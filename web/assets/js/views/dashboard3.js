/* Buildora AI — in-app templates, integrations, notifications, activity, settings, project overview. */
(function () {
  var V = window.Views, esc = UI.esc, icon = UI.icon;
  function page(o) { return { html: AppShell.render(o), mount: AppShell.mount, title: (o.docTitle || o.title + ' — Buildora AI') }; }

  V.appTemplates = function () {
    var cards = DATA.TEMPLATES.map(function (t) {
      return '<article class="tpl"><div class="tpl__thumb"><svg viewBox="0 0 160 100" preserveAspectRatio="none"><rect width="160" height="100" fill="#0A1628"/><rect x="12" y="20" width="60" height="5" rx="2" fill="' + t.accent + '"/><rect x="12" y="31" width="90" height="4" rx="2" fill="rgba(247,240,227,.45)"/><rect x="12" y="52" width="34" height="9" rx="4" fill="' + t.accent + '"/><rect x="104" y="18" width="44" height="46" rx="4" fill="rgba(247,240,227,.12)"/><rect x="12" y="72" width="40" height="18" rx="3" fill="rgba(247,240,227,.1)"/><rect x="58" y="72" width="40" height="18" rx="3" fill="rgba(247,240,227,.1)"/><rect x="104" y="72" width="44" height="18" rx="3" fill="rgba(247,240,227,.1)"/></svg></div>' +
        '<div class="tpl__body"><div class="row between"><h3>' + esc(I18N.bi(t.name)) + '</h3><span class="badge badge--gold">' + (t.plan === 'free' ? T('Free', 'مجاني') : T('Pro', 'برو')) + '</span></div>' +
        '<p>' + esc(I18N.bi(t.desc)) + '</p><div class="tpl__foot"><span class="tiny muted mono">' + t.stack + '</span>' +
        '<button class="btn btn--gold btn--xs" data-use-tpl="' + t.id + '">' + T('Clone', 'انسخ') + '</button></div></div></article>';
    }).join('');
    return page({
      active: '/app/templates', title: T('Templates', 'القوالب'), crumb: T('Resources', 'المصادر'),
      content: '<div class="page-head"><div><h1>' + T('Templates', 'القوالب') + '</h1><p>' + T('Cloning a template creates a new project with generated files you can edit.', 'نسخ قالب بيعمل مشروع جديد بملفات تقدر تعدّلها.') + '</p></div>' +
        '<div class="page-head__actions"><a class="btn btn--outline btn--sm" href="#/templates">' + T('Public catalogue', 'الكتالوج العام') + '</a></div></div>' +
        '<div class="tpl-grid">' + cards + '</div>'
    });
  };

  V.appIntegrations = function (ctx) {
    var cat = ctx.query.cat || 'all';
    var list = DATA.INTEGRATIONS.filter(function (i) { return cat === 'all' || i.cat === i.cat && (cat === 'all' || i.cat === cat); });
    var cards = list.map(function (i) {
      var st = Store.state.integrations[i.id];
      return '<article class="int-card"><div class="row gap-4"><div class="int-card__logo">' + i.mark + '</div><div style="min-width:0"><b style="font-size:14px;display:block">' + i.name + '</b><span class="tiny muted">' + i.region + '</span></div><div style="margin-inline-start:auto">' + UI.statusBadge(st.status) + '</div></div>' +
        '<p class="small muted" style="line-height:1.6;min-height:38px">' + esc(I18N.bi(i.desc)) + '</p>' +
        '<div class="row between" style="margin-top:auto"><span class="tiny faint">' + (st.testedAt ? T('Tested ', 'اتجرب ') + I18N.rel(st.testedAt) : T('Never tested', 'متجربش')) + '</span>' +
        '<button class="btn btn--soft btn--xs" data-int="' + i.id + '">' + (st.status === 'connected' ? T('Configure', 'إعداد') : T('Connect', 'ربط')) + '</button></div></article>';
    }).join('');
    var out = page({
      active: '/app/integrations', title: T('Integrations', 'التكاملات'), crumb: T('Resources', 'المصادر'),
      content: '<div class="page-head"><div><h1>' + T('Integrations', 'التكاملات') + '</h1><p>' + T('Connect providers with your own keys. Credentials stay in this browser.', 'وصّل البوابات بمفاتيحك. المفاتيح بتفضل في المتصفح.') + '</p></div></div>' +
        '<div class="row wrap gap-3 mb-4">' + DATA.INTEGRATION_CATS.map(function (c) {
          return '<a class="chip' + (cat === c.id ? ' is-active' : '') + '" href="#/app/integrations?cat=' + c.id + '">' + T(c.en, c.ar) + '</a>';
        }).join('') + '</div><div class="grid grid--3">' + cards + '</div>'
    });
    var base = out.mount;
    out.mount = function (root) {
      base(root);
      root.querySelectorAll('[data-int]').forEach(function (b) {
        b.addEventListener('click', function () { openIntegration(b.getAttribute('data-int')); });
      });
      if (ctx.query.id) openIntegration(ctx.query.id);
    };
    return out;
  };

  function openIntegration(id) {
    var def = DATA.INTEGRATIONS.filter(function (x) { return x.id === id; })[0];
    if (!def) return;
    var st = Store.state.integrations[id];
    var fields = def.fields.map(function (f) {
      var val = (st.config || {})[f.k] || '';
      return '<div class="field"><label class="label">' + f.label + '</label><input class="input' + (f.type === 'password' ? ' input--mono' : '') + '" data-k="' + f.k + '" type="' + (f.type === 'password' ? 'password' : 'text') + '" value="' + esc(val) + '" placeholder="' + (f.type === 'password' ? '••••••••' : '') + '" /></div>';
    }).join('');
    var logs = (st.logs || []).slice(0, 4).map(function (l) {
      return '<div class="row gap-3 tiny" style="padding:6px 0;border-bottom:1px solid var(--border)"><span class="badge ' + (l.ok ? 'badge--ok' : 'badge--danger') + '">' + (l.ok ? 'OK' : 'ERR') + '</span><span class="muted">' + esc(l.msg) + '</span><span class="faint" style="margin-inline-start:auto">' + I18N.rel(l.ts) + '</span></div>';
    }).join('');
    UI.modal({
      title: def.name + ' · ' + T('configuration', 'الإعداد'),
      wide: true,
      body: '<div class="row between mb-4">' + UI.statusBadge(st.status) + '<span class="tiny muted">' + T('Credentials are stored in localStorage in this demo', 'المفاتيح بتتخزن في localStorage في الديمو') + '</span></div>' +
        '<div class="grid grid--2">' + fields + '</div>' +
        (logs ? '<h4 class="h4 mt-5 mb-2">' + T('Connection log', 'سجل الاتصال') + '</h4>' + logs : '') +
        '<div class="notice mt-4">' + icon('info') + '<div>' + T('Connection tests are simulated: the app checks that fields are filled, it does not call the provider.', 'اختبار الاتصال محاكاة: التطبيق بيتأكد إن الحقول متملية، ومش بينادي على البوابة.') + '</div></div>',
      footer: '<button class="btn btn--ghost btn--sm" data-test>' + T('Test connection', 'اختبر الاتصال') + '</button>' +
        (st.status === 'connected' ? '<button class="btn btn--danger btn--sm" data-disc>' + T('Disconnect', 'فصل') + '</button>' : '') +
        '<button class="btn btn--gold btn--sm" data-save>' + T('Save and connect', 'حفظ وربط') + '</button>',
      onMount: function (panel) {
        panel.querySelector('[data-save]').addEventListener('click', function () {
          var cfg = {};
          panel.querySelectorAll('[data-k]').forEach(function (i) { cfg[i.getAttribute('data-k')] = i.value.trim(); });
          var missing = def.fields.filter(function (f) { return !cfg[f.k]; });
          if (missing.length) { UI.toast(T('Fill every field before connecting', 'املا كل الحقول قبل الربط'), 'err'); return; }
          Store.connectIntegration(id, cfg);
          UI.closeModal();
          UI.toast(T('Connected (simulated)', 'اتوصل (محاكاة)'), 'ok');
          Router.refresh();
        });
        panel.querySelector('[data-test]').addEventListener('click', function () {
          var ok = Store.testIntegration(id);
          UI.toast(ok ? T('Connection test passed (simulated)', 'اختبار الاتصال نجح (محاكاة)') : T('No saved credentials to test', 'مفيش مفاتيح محفوظة للاختبار'), ok ? 'ok' : 'err');
          Router.refresh();
        });
        var disc = panel.querySelector('[data-disc]');
        if (disc) disc.addEventListener('click', function () {
          Store.disconnectIntegration(id); UI.closeModal(); UI.toast(T('Disconnected', 'اتفصل'), 'ok'); Router.refresh();
        });
      }
    });
  }

  V.notifications = function (ctx) {
    var onlyUnread = ctx.query.filter === 'unread';
    var list = Store.state.notifications.filter(function (n) { return !onlyUnread || !n.read; });
    var rows = list.map(function (n) {
      var ic = n.kind === 'deploy' ? 'rocket' : n.kind === 'credit' ? 'zap' : n.kind === 'warn' ? 'alert' : n.kind === 'billing' ? 'card' : 'info';
      return '<div class="notif' + (n.read ? '' : ' is-unread') + '" data-notif="' + n.id + '"><span class="notif__ico">' + icon(ic) + '</span>' +
        '<div class="grow" style="min-width:0"><div class="notif__t">' + esc(n.title) + '</div><div class="notif__b">' + esc(n.body) + '</div>' +
        '<div class="tiny faint mt-2">' + I18N.rel(n.ts) + (n.projectId ? ' · <a href="#/app/projects/' + n.projectId + '" style="color:var(--gold-3)">' + T('Open project', 'افتح المشروع') + '</a>' : '') + '</div></div>' +
        (n.read ? '' : '<span class="badge badge--gold">' + T('New', 'جديد') + '</span>') + '</div>';
    }).join('');
    var out = page({
      active: '/app/notifications', title: T('Notifications', 'الإشعارات'), crumb: T('Resources', 'المصادر'),
      content: '<div class="page-head"><div><h1>' + T('Notifications', 'الإشعارات') + '</h1><p>' + T('Build results, credit events and delivery warnings.', 'نتائج البناء وأحداث الكريديت وتحذيرات التسليم.') + '</p></div>' +
        '<div class="page-head__actions"><button class="btn btn--outline btn--sm" data-readall>' + T('Mark all read', 'علّم الكل مقروء') + '</button></div></div>' +
        '<div class="row wrap gap-3 mb-4"><a class="chip' + (!onlyUnread ? ' is-active' : '') + '" href="#/app/notifications">' + T('All', 'الكل') + '</a><a class="chip' + (onlyUnread ? ' is-active' : '') + '" href="#/app/notifications?filter=unread">' + T('Unread', 'غير مقروء') + '</a></div>' +
        '<div class="card">' + (rows || '<div class="empty">' + icon('bell') + '<h4>' + T('Nothing here', 'مفيش حاجة') + '</h4><p>' + T('Notifications appear after a build, a deployment or a credit event.', 'الإشعارات بتظهر بعد بناء أو نشر أو حركة كريديت.') + '</p></div>') + '</div>'
    });
    var base = out.mount;
    out.mount = function (root) {
      base(root);
      root.querySelectorAll('[data-notif]').forEach(function (n) {
        n.addEventListener('click', function () { Store.markRead(n.getAttribute('data-notif')); n.classList.remove('is-unread'); App.updateChrome(); });
      });
      var ra = root.querySelector('[data-readall]');
      if (ra) ra.addEventListener('click', function () { Store.markAllRead(); UI.toast(T('All notifications marked read', 'كل الإشعارات اتعلّمت مقروءة'), 'ok'); Router.refresh(); });
    };
    return out;
  };

  V.activity = function (ctx) {
    var f = ctx.query.type || 'all';
    var list = Store.state.activity.filter(function (a) { return f === 'all' || a.type === f; });
    var items = list.map(function (a) {
      return '<div class="tl-item"><div class="tl-t">' + esc(a.text) + (a.projectId ? ' · <a href="#/app/projects/' + a.projectId + '" style="color:var(--gold-3)">' + T('view', 'شوف') + '</a>' : '') + '</div>' +
        '<div class="tl-time">' + I18N.date(a.ts, true) + ' · ' + esc(a.type) + '</div></div>';
    }).join('');
    return page({
      active: '/app/activity', title: T('Activity', 'النشاط'), crumb: T('Resources', 'المصادر'),
      content: '<div class="page-head"><div><h1>' + T('Activity', 'النشاط') + '</h1><p>' + T('Everything you did in this workspace, newest first.', 'كل اللي عملته في المساحة، الأحدث الأول.') + '</p></div></div>' +
        '<div class="row wrap gap-3 mb-4">' + [['all', 'All', 'الكل'], ['build', 'Builds', 'بناء'], ['deploy', 'Deployments', 'نشر'], ['edit', 'Edits', 'تعديل'], ['create', 'Created', 'إنشاء'], ['billing', 'Billing', 'فواتير']].map(function (x) {
          return '<a class="chip' + (f === x[0] ? ' is-active' : '') + '" href="#/app/activity?type=' + x[0] + '">' + T(x[1], x[2]) + '</a>';
        }).join('') + '</div>' +
        '<div class="card card--pad">' + (items ? '<div class="timeline">' + items + '</div>' : '<div class="empty">' + icon('clock') + '<h4>' + T('No activity yet', 'مفيش نشاط') + '</h4></div>') + '</div>'
    });
  };

  V.settings = function () {
    var s = Store.state.settings;
    var keys = s.apiKeys.map(function (k) {
      return '<div class="row between gap-4" style="padding:10px 0;border-bottom:1px solid var(--border)"><div style="min-width:0"><b style="font-size:13px">' + esc(k.label) + '</b><div class="tiny mono muted truncate">' + esc(k.key.slice(0, 12)) + '••••••••</div><div class="tiny faint">' + T('Created ', 'اتعمل ') + I18N.date(k.created) + '</div></div>' +
        '<div class="row gap-2"><button class="icon-btn" data-copykey="' + k.id + '" title="' + T('Copy', 'نسخ') + '">' + icon('copy') + '</button><button class="icon-btn" data-revoke="' + k.id + '" title="' + T('Revoke', 'إلغاء') + '">' + icon('trash') + '</button></div></div>';
    }).join('');
    var content = '<div class="page-head"><div><h1>' + T('Settings', 'الإعدادات') + '</h1><p>' + T('Profile, workspace, appearance and security.', 'الملف والمساحة والمظهر والأمان.') + '</p></div></div>' +
      '<div class="split-2"><div class="col gap-5">' +
        '<div class="card card--pad"><h3 class="h4">' + T('Profile', 'الملف') + '</h3><div class="grid grid--2 mt-4"><div class="field"><label class="label">' + T('Full name', 'الاسم') + '</label><input class="input" data-set="name" value="' + esc(s.name) + '" /></div>' +
          '<div class="field"><label class="label">' + T('Email', 'الإيميل') + '</label><input class="input" data-set="email" value="' + esc(s.email) + '" /></div></div>' +
          '<div class="field mt-4"><label class="label">' + T('Workspace name', 'اسم المساحة') + '</label><input class="input" data-set="workspace" value="' + esc(s.workspace) + '" /></div>' +
          '<div class="row end mt-4"><button class="btn btn--gold btn--sm" data-save-profile>' + T('Save changes', 'حفظ التغييرات') + '</button></div></div>' +
        '<div class="card card--pad"><h3 class="h4">' + T('Appearance and language', 'المظهر واللغة') + '</h3>' +
          '<div class="row between wrap gap-4 mt-4"><div><b style="font-size:13px">' + T('Theme', 'الوضع') + '</b><div class="tiny muted">' + T('Light or dark across the whole app', 'فاتح أو غامق في كل التطبيق') + '</div></div>' +
            '<div class="seg"><button class="seg__btn' + (Store.state.theme === 'light' ? ' is-active' : '') + '" data-theme="light">' + T('Light', 'فاتح') + '</button><button class="seg__btn' + (Store.state.theme === 'dark' ? ' is-active' : '') + '" data-theme="dark">' + T('Dark', 'غامق') + '</button></div></div>' +
          '<div class="divider" style="margin:16px 0"></div>' +
          '<div class="row between wrap gap-4"><div><b style="font-size:13px">' + T('Interface language', 'لغة الواجهة') + '</b><div class="tiny muted">' + T('Arabic switches the layout to RTL', 'العربي بيقلب التصميم لـRTL') + '</div></div>' +
            '<div class="seg"><button class="seg__btn' + (Store.state.lang === 'en' ? ' is-active' : '') + '" data-lang="en">English</button><button class="seg__btn' + (Store.state.lang === 'ar' ? ' is-active' : '') + '" data-lang="ar">العربية</button></div></div></div>' +
        '<div class="card card--pad"><h3 class="h4">' + T('API keys', 'مفاتيح API') + '</h3><p class="small muted mt-2">' + T('Use a key to read your projects from your own scripts. Keys are local to this demo.', 'استخدم مفتاح لقراءة مشاريعك من سكربتاتك. المفاتيح محلية في الديمو.') + '</p>' +
          '<div class="mt-3">' + keys + '</div><button class="btn btn--outline btn--sm mt-4" data-newkey>' + icon('plus') + T('Create key', 'مفتاح جديد') + '</button></div>' +
      '</div>' +
      '<div class="col gap-5"><div class="card card--pad"><h3 class="h4">' + T('Security', 'الأمان') + '</h3>' +
        '<div class="flag-row"><div><b>' + T('Two-factor authentication', 'التحقق بخطوتين') + '</b><span>' + T('Ask for a code when signing in', 'اطلب كود عند الدخول') + '</span></div><label class="switch"><input type="checkbox" data-twofa ' + (s.twofa ? 'checked' : '') + ' /><span class="switch__track"></span></label></div>' +
        '<div class="flag-row"><div><b>' + T('Product emails', 'إيميلات المنتج') + '</b><span>' + T('Build results and credit warnings', 'نتائج البناء وتحذيرات الكريديت') + '</span></div><label class="switch"><input type="checkbox" data-pref="productEmails" ' + (s.productEmails ? 'checked' : '') + ' /><span class="switch__track"></span></label></div>' +
        '<div class="flag-row"><div><b>' + T('Weekly digest', 'ملخص أسبوعي') + '</b><span>' + T('Usage and spending summary', 'ملخص الاستخدام والصرف') + '</span></div><label class="switch"><input type="checkbox" data-pref="weeklyDigest" ' + (s.weeklyDigest ? 'checked' : '') + ' /><span class="switch__track"></span></label></div></div>' +
        '<div class="card card--pad"><h3 class="h4">' + T('Data', 'البيانات') + '</h3><p class="small muted mt-2">' + T('Everything in this workspace lives in your browser. Export it or start over.', 'كل حاجة في المساحة دي في متصفحك. صدّرها أو ابدأ من جديد.') + '</p>' +
          '<div class="row gap-3 mt-4 wrap"><button class="btn btn--soft btn--sm" data-export>' + icon('download') + T('Export workspace', 'تصدير المساحة') + '</button>' +
          '<button class="btn btn--danger btn--sm" data-reset>' + T('Reset demo data', 'إعادة ضبط الديمو') + '</button></div></div>' +
        '<div class="card card--pad"><h3 class="h4">' + T('Danger zone', 'منطقة الخطر') + '</h3><p class="small muted mt-2">' + T('Deleting the workspace removes every project, deployment and invoice from this browser.', 'مسح المساحة بيشيل كل مشروع ونشر وفاتورة من المتصفح.') + '</p>' +
          '<button class="btn btn--danger btn--sm btn--block mt-4" data-delete-ws>' + T('Delete workspace', 'امسح المساحة') + '</button></div></div></div>';

    var out = page({ active: '/app/settings', title: T('Settings', 'الإعدادات'), crumb: T('Account', 'الحساب'), content: content });
    var base = out.mount;
    out.mount = function (root) {
      base(root);
      root.querySelector('[data-save-profile]').addEventListener('click', function () {
        var patch = {};
        root.querySelectorAll('[data-set]').forEach(function (i) { patch[i.getAttribute('data-set')] = i.value.trim(); });
        Store.updateSettings(patch);
        Store.updateSession({ name: patch.name });
        UI.toast(T('Settings saved', 'الإعدادات اتحفظت'), 'ok');
        Router.refresh();
      });
      root.querySelectorAll('[data-theme]').forEach(function (b) {
        b.addEventListener('click', function () { Store.setTheme(b.getAttribute('data-theme')); document.documentElement.setAttribute('data-theme', Store.state.theme); Router.refresh(); });
      });
      root.querySelectorAll('[data-lang]').forEach(function (b) {
        b.addEventListener('click', function () { Store.setLang(b.getAttribute('data-lang')); I18N.setLang(Store.state.lang); Router.refresh(); });
      });
      root.querySelector('[data-twofa]').addEventListener('change', function (e) { Store.updateSettings({ twofa: e.target.checked }); UI.toast(e.target.checked ? T('Two-factor enabled (demo)', 'التحقق بخطوتين اتفعّل (ديمو)') : T('Two-factor disabled', 'التحقق بخطوتين اتوقف'), 'ok'); });
      root.querySelectorAll('[data-pref]').forEach(function (i) {
        i.addEventListener('change', function () { var p = {}; p[i.getAttribute('data-pref')] = i.checked; Store.updateSettings(p); });
      });
      root.querySelector('[data-newkey]').addEventListener('click', function () {
        UI.modal({
          title: T('Create an API key', 'مفتاح API جديد'),
          body: '<div class="field"><label class="label">' + T('Label', 'الاسم') + '</label><input class="input" data-label placeholder="CI pipeline" /></div>',
          footer: '<button class="btn btn--ghost btn--sm" data-close>' + T('Cancel', 'إلغاء') + '</button><button class="btn btn--gold btn--sm" data-ok>' + T('Create', 'اعمل') + '</button>',
          onMount: function (p) {
            p.querySelector('[data-ok]').addEventListener('click', function () {
              var k = Store.addApiKey(p.querySelector('[data-label]').value.trim() || 'New key');
              UI.closeModal(); UI.copy(k.key); Router.refresh();
            });
          }
        });
      });
      root.querySelectorAll('[data-copykey]').forEach(function (b) {
        b.addEventListener('click', function () { var k = Store.state.settings.apiKeys.filter(function (x) { return x.id === b.getAttribute('data-copykey'); })[0]; if (k) UI.copy(k.key); });
      });
      root.querySelectorAll('[data-revoke]').forEach(function (b) {
        b.addEventListener('click', function () {
          UI.confirm({ title: T('Revoke this key?', 'تلغي المفتاح؟'), body: T('Scripts using it will stop working immediately.', 'السكربتات اللي بتستخدمه هتوقف فوراً.'), danger: true, confirm: T('Revoke', 'إلغاء') }).then(function (yes) { if (yes) { Store.revokeApiKey(b.getAttribute('data-revoke')); UI.toast(T('Key revoked', 'المفتاح اتلغى'), 'ok'); Router.refresh(); } });
        });
      });
      root.querySelector('[data-export]').addEventListener('click', function () {
        UI.download('buildora-workspace.json', JSON.stringify(Store.state, null, 2), 'application/json');
        UI.toast(T('Workspace exported', 'المساحة اتصدرت'), 'ok');
      });
      root.querySelector('[data-reset]').addEventListener('click', function () {
        UI.confirm({ title: T('Reset the demo data?', 'تعيد ضبط بيانات الديمو؟'), body: T('This restores the three sample projects and clears everything you created in this browser.', 'ده بيرجع التلات مشاريع النموذجية ويمسح كل اللي عملته في المتصفح.'), danger: true, confirm: T('Reset', 'إعادة ضبط') }).then(function (yes) { if (yes) { Store.reset(); UI.toast(T('Demo data restored', 'بيانات الديمو رجعت'), 'ok'); Router.go('/app/overview'); } });
      });
      root.querySelector('[data-delete-ws]').addEventListener('click', function () {
        UI.confirm({ title: T('Delete the workspace?', 'تمسح المساحة؟'), body: T('Every project, deployment and invoice in this browser is removed and you are signed out.', 'كل مشروع ونشر وفاتورة في المتصفح هيتشالوا وهتخرج.'), danger: true, confirm: T('Delete everything', 'امسح كل حاجة') }).then(function (yes) { if (yes) { Store.reset(); Store.logout(); UI.toast(T('Workspace deleted', 'المساحة اتمسحت'), 'ok'); Router.go('/'); } });
      });
    };
    return out;
  };

  V.projectOverview = function (ctx) {
    var p = Store.project(ctx.params.id);
    if (!p) return V.notFound();
    var tm = UI.typeMeta(p.type);
    var deps = Store.deploymentsFor(p.id);
    var files = Object.keys(p.files).sort();
    var content = '<div class="page-head"><div><div class="row gap-3"><span class="proj-ico">' + icon(tm.icon) + '</span><h1>' + esc(p.name) + '</h1>' + UI.statusBadge(p.status) + '</div>' +
      '<p>' + T(tm.en, tm.ar) + ' · ' + esc(p.framework) + ' · ' + (p.lang === 'ar' ? T('Arabic (RTL)', 'عربي (RTL)') : 'English (LTR)') + ' · ' + T('updated ', 'آخر تحديث ') + I18N.rel(p.updatedAt) + '</p></div>' +
      '<div class="page-head__actions"><button class="btn btn--outline btn--sm" data-rename>' + icon('edit') + T('Rename', 'تغيير الاسم') + '</button>' +
        '<button class="btn btn--outline btn--sm" data-dup>' + icon('copy') + T('Duplicate', 'نسخة') + '</button>' +
        '<a class="btn btn--gold btn--sm" href="#/app/projects/' + p.id + '/build">' + icon('wand') + T('Open builder', 'افتح البناء') + '</a></div></div>' +
      '<div class="row wrap gap-3 mb-5">' +
        [['editor', 'Visual editor', 'المحرر المرئي', 'layout'], ['code', 'Code', 'الكود', 'code'], ['database', 'Database', 'قاعدة البيانات', 'database'], ['api', 'API explorer', 'واجهات API', 'server']].map(function (x) {
          return '<a class="chip" href="#/app/projects/' + p.id + '/' + x[0] + '">' + icon(x[3], 14) + T(x[1], x[2]) + '</a>';
        }).join('') + '<a class="chip" href="#/app/deployments?project=' + p.id + '">' + icon('rocket', 14) + T('Deployments', 'النشر') + '</a></div>' +
      '<div class="stat-grid">' +
        '<div class="stat"><div class="stat__label">' + icon('file') + T('Files', 'ملفات') + '</div><div class="stat__value">' + files.length + '</div></div>' +
        '<div class="stat"><div class="stat__label">' + icon('database') + T('Tables', 'جداول') + '</div><div class="stat__value">' + p.schema.tables.length + '</div></div>' +
        '<div class="stat"><div class="stat__label">' + icon('rocket') + T('Deployments', 'نشر') + '</div><div class="stat__value">' + deps.length + '</div></div>' +
        '<div class="stat"><div class="stat__label">' + icon('zap') + T('Credits used', 'كريديت مستخدم') + '</div><div class="stat__value">' + p.creditsUsed + '</div></div></div>' +
      '<div class="split-2 mt-5"><div class="card"><div class="card__head"><h3>' + T('Source files', 'ملفات المشروع') + '</h3><a class="btn btn--ghost btn--xs" href="#/app/projects/' + p.id + '/code">' + T('Open editor', 'افتح المحرر') + '</a></div>' +
        '<div class="table-wrap"><table class="table"><tbody>' + files.slice(0, 10).map(function (f) {
          return '<tr><td class="mono" style="font-size:12px">' + esc(f) + '</td><td class="num tiny muted">' + String(p.files[f]).split('\n').length + ' ' + T('lines', 'سطر') + '</td></tr>';
        }).join('') + '</tbody></table></div></div>' +
        '<div class="col gap-5"><div class="card card--pad"><h3 class="h4">' + T('The brief', 'الوصف') + '</h3><p class="small muted mt-3" style="line-height:1.7">' + esc(p.prompt || T('No brief was written for this project.', 'مفيش وصف مكتوب للمشروع ده.')) + '</p></div>' +
        '<div class="card card--pad"><h3 class="h4">' + T('Deployments', 'النشر') + '</h3>' + (deps.length ? deps.slice(0, 3).map(function (d) {
          return '<div class="row between gap-3" style="padding:8px 0;border-bottom:1px solid var(--border)"><div style="min-width:0"><div class="mono tiny truncate">' + esc(d.url) + '</div><div class="tiny faint">' + I18N.rel(d.createdAt) + '</div></div>' + UI.statusBadge(d.status) + '</div>';
        }).join('') : '<p class="small muted mt-3">' + T('Nothing deployed yet.', 'لسه مفيش نشر.') + '</p>') +
        '<a class="btn btn--outline btn--sm btn--block mt-4" href="#/app/deployments?project=' + p.id + '">' + T('Manage deployments', 'إدارة النشر') + '</a></div></div></div>' +
      '<div class="card card--pad mt-5" style="border-color:rgba(180,69,58,.3)"><div class="row between wrap gap-4"><div><h3 class="h4">' + T('Delete project', 'مسح المشروع') + '</h3><p class="small muted mt-2">' + T('Removes the project, its files and its deployment records from this browser.', 'بيشيل المشروع وملفاته وسجلات نشره من المتصفح.') + '</p></div>' +
        '<button class="btn btn--danger btn--sm" data-del>' + T('Delete', 'امسح') + '</button></div></div>';

    var out = page({ active: '/app/projects', title: p.name, crumb: T('Projects', 'المشاريع'), content: content });
    var base = out.mount;
    out.mount = function (root) {
      base(root);
      root.querySelector('[data-del]').addEventListener('click', function () {
        UI.confirm({ title: T('Delete ' + p.name + '?', 'تمسح ' + p.name + '؟'), body: T('This cannot be undone in the demo.', 'مش ممكن ترجع في الديمو.'), danger: true, confirm: T('Delete', 'امسح') }).then(function (yes) {
          if (yes) { Store.deleteProject(p.id); UI.toast(T('Project deleted', 'المشروع اتمسح'), 'ok'); Router.go('/app/projects'); }
        });
      });
      root.querySelector('[data-dup]').addEventListener('click', function () { var c = Store.duplicateProject(p.id); UI.toast(T('Project duplicated', 'المشروع اتنسخ'), 'ok'); Router.go('/app/projects/' + c.id); });
      root.querySelector('[data-rename]').addEventListener('click', function () {
        UI.modal({
          title: T('Rename project', 'تغيير اسم المشروع'),
          body: '<div class="field"><label class="label">' + T('Name', 'الاسم') + '</label><input class="input" data-name value="' + esc(p.name) + '" /></div>',
          footer: '<button class="btn btn--ghost btn--sm" data-close>' + T('Cancel', 'إلغاء') + '</button><button class="btn btn--gold btn--sm" data-ok>' + T('Save', 'حفظ') + '</button>',
          onMount: function (panel) {
            panel.querySelector('[data-ok]').addEventListener('click', function () {
              var v = panel.querySelector('[data-name]').value.trim();
              if (v.length < 2) { UI.toast(T('Name is too short', 'الاسم قصير'), 'err'); return; }
              Store.updateProject(p.id, { name: v, slug: Gen.slug(v) });
              UI.closeModal(); Router.refresh();
            });
          }
        });
      });
    };
    return out;
  };
})();
