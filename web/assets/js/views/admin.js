/* Buildora AI — super admin dashboard. */
(function () {
  var V = window.Views, esc = UI.esc, icon = UI.icon;

  var TABS = [
    ['overview', 'Overview', 'نظرة عامة', 'gauge'],
    ['users', 'Users', 'المستخدمون', 'users'],
    ['projects', 'Projects', 'المشاريع', 'layers'],
    ['revenue', 'Revenue', 'الإيرادات', 'card'],
    ['ai', 'AI usage', 'استخدام AI', 'sparkles'],
    ['workers', 'Workers', 'العمال', 'server'],
    ['flags', 'Feature flags', 'خصائص', 'puzzle'],
    ['audit', 'Audit log', 'سجل التدقيق', 'shield']
  ];

  function shell(active, title, content) {
    var s = Store.state.session || {};
    return '<div class="app" style="grid-template-columns:236px minmax(0,1fr)">' +
      '<aside class="sidebar"><div class="sb-brand"><span class="brand__mark">' + UI.logoMark() + '</span><span class="brand__name">Buildora <b>AI</b></span></div>' +
        '<div style="padding:0 14px 10px"><span class="badge badge--gold">' + T('Super admin', 'إدارة عليا') + '</span></div>' +
        '<nav class="sb-nav">' + TABS.map(function (t) {
          return '<a class="sb-link' + (active === t[0] ? ' is-active' : '') + '" href="#/admin?tab=' + t[0] + '">' + icon(t[3]) + '<span>' + T(t[1], t[2]) + '</span></a>';
        }).join('') + '</nav>' +
        '<div class="sb-foot"><a class="sb-link" href="#/app/overview">' + icon('arrowLeft') + '<span>' + T('Back to workspace', 'رجوع للمساحة') + '</span></a>' +
        '<div class="sb-user"><span class="avatar">' + UI.initials(s.name || 'Admin') + '</span><span class="grow" style="min-width:0"><span class="sb-user__name truncate">' + esc(s.name || 'Admin') + '</span><span class="sb-user__plan">' + T('platform staff', 'فريق المنصة') + '</span></span></div></div></aside>' +
      '<div class="main"><header class="topbar"><button class="icon-btn mobile-only" data-sidebar-toggle>' + icon('menu') + '</button>' +
        '<div><div class="tb-crumb">' + T('Platform', 'المنصة') + '</div><div class="tb-title">' + title + '</div></div>' +
        '<div class="tb-actions"><button class="icon-btn" data-theme-toggle><span data-theme-icon></span></button>' +
        '<button class="icon-btn" data-lang-toggle><span data-lang-label style="font-size:12.5px;font-weight:600">ع</span></button>' +
        '<a class="btn btn--outline btn--sm" href="#/app/overview">' + T('Exit admin', 'خروج من الإدارة') + '</a></div></header>' +
        '<main class="content">' + content + '</main></div></div>';
  }

  function statCard(label, value, delta, ic) {
    return '<div class="stat"><div class="stat__label">' + icon(ic) + label + '</div><div class="stat__value">' + value + '</div>' + (delta ? '<div class="stat__delta up">' + delta + '</div>' : '') + '</div>';
  }

  V.admin = function (ctx) {
    var tab = ctx.query.tab || 'overview';
    var admin = Store.admin();
    var users = admin.users;
    var content = '';

    if (tab === 'overview') {
      var days = [];
      for (var i = 13; i >= 0; i--) {
        var d = new Date(); d.setDate(d.getDate() - i);
        days.push({ d: d, v: 2400 + ((d.getDate() * 53 + d.getMonth() * 97) % 3600) });
      }
      var max = Math.max.apply(null, days.map(function (x) { return x.v; }));
      content = '<div class="page-head"><div><h1>' + T('Platform overview', 'نظرة على المنصة') + '</h1><p>' + T('Signups, builds and revenue across every workspace.', 'التسجيلات والبناءات والإيرادات في كل المساحات.') + '</p></div>' +
        '<div class="page-head__actions"><span class="badge badge--ok">' + T('All systems operational', 'كل الأنظمة شغالة') + '</span></div></div>' +
        '<div class="stat-grid">' + statCard(T('MRR', 'الإيراد الشهري'), I18N.money(48260), '+12.4% ' + T('vs last month', 'عن الشهر اللي فات'), 'card') +
          statCard(T('Users', 'المستخدمون'), I18N.num(users.length + 1240), '+38 ' + T('this week', 'الأسبوع ده'), 'users') +
          statCard(T('Projects', 'المشاريع'), I18N.num(18437), '+214 ' + T('this week', 'الأسبوع ده'), 'layers') +
          statCard(T('Builds today', 'بناءات النهاردة'), '312', T('98.2% success', '98.2% نجاح'), 'wand') + '</div>' +
        '<div class="split-2 mt-5"><div class="card card--pad"><div class="row between"><h3 class="h4">' + T('Builds per day', 'بناءات يوم بيوم') + '</h3><span class="tiny muted">' + T('14 days', '14 يوم') + '</span></div>' +
          '<div class="mini-chart mt-5">' + days.map(function (x) { return '<i style="height:' + Math.round(x.v / max * 100) + '%" title="' + I18N.date(x.d) + '"></i>'; }).join('') + '</div>' +
          '<div class="chart-legend"><span>' + I18N.date(days[0].d) + '</span><span>' + I18N.date(days[13].d) + '</span></div></div>' +
          '<div class="card"><div class="card__head"><h3>' + T('Recent signups', 'تسجيلات حديثة') + '</h3><a class="btn btn--ghost btn--xs" href="#/admin?tab=users">' + T('All users', 'كل المستخدمين') + '</a></div>' +
          users.slice(0, 5).map(function (u) {
            return '<div class="list__item"><span class="avatar">' + UI.initials(u.name) + '</span><div class="grow" style="min-width:0"><div style="font-size:12.5px;font-weight:600">' + esc(u.name) + '</div><div class="tiny muted truncate">' + esc(u.email) + '</div></div><span class="badge">' + u.plan + '</span></div>';
          }).join('') + '</div></div>' +
        '<div class="notice mt-5">' + icon('info') + '<div>' + T('This dashboard reads the same local demo data as the workspace. Numbers marked as platform-wide are generated for the demo.', 'اللوحة دي بتقرا نفس بيانات الديمو المحلية. الأرقام العامة على المنصة مولّدة للديمو.') + '</div></div>';
    }

    if (tab === 'users') {
      var q = (ctx.query.q || '').toLowerCase();
      var list = users.filter(function (u) { return !q || (u.name + ' ' + u.email).toLowerCase().indexOf(q) > -1; });
      content = '<div class="page-head"><div><h1>' + T('Users', 'المستخدمون') + '</h1><p>' + T('Change a plan, adjust credits or suspend an account.', 'غيّر خطة أو عدّل كريديت أو أوقف حساب.') + '</p></div>' +
        '<div class="page-head__actions"><form class="tb-search" data-user-search style="max-width:260px;width:100%">' + icon('search') + '<input class="input" name="q" value="' + esc(ctx.query.q || '') + '" placeholder="' + T('Search users', 'ابحث عن مستخدم') + '" /></form></div></div>' +
        '<div class="card"><div class="table-wrap"><table class="table"><thead><tr><th>' + T('User', 'المستخدم') + '</th><th>' + T('Plan', 'الخطة') + '</th><th class="num">' + T('Projects', 'مشاريع') + '</th><th class="num">' + T('Credits', 'كريديت') + '</th><th>' + T('Status', 'الحالة') + '</th><th>' + T('Joined', 'الانضمام') + '</th><th></th></tr></thead><tbody>' +
        list.map(function (u) {
          return '<tr><td><div class="row gap-3"><span class="avatar">' + UI.initials(u.name) + '</span><div style="min-width:0"><b style="font-size:12.5px;display:block">' + esc(u.name) + '</b><span class="tiny muted">' + esc(u.email) + '</span></div></div></td>' +
            '<td><select class="select input--sm" style="width:110px;height:30px" data-plan-for="' + u.id + '">' + ['free', 'starter', 'pro', 'business'].map(function (pl) { return '<option' + (u.plan === pl ? ' selected' : '') + '>' + pl + '</option>'; }).join('') + '</select></td>' +
            '<td class="num">' + u.projects + '</td><td class="num">' + I18N.num(u.credits) + '</td>' +
            '<td>' + UI.statusBadge(u.status) + '</td><td class="tiny muted">' + I18N.date(u.joined) + '</td>' +
            '<td><div class="row gap-2 justify-end"><button class="btn btn--ghost btn--xs" data-credits-for="' + u.id + '">' + T('+500', '+500') + '</button>' +
            '<button class="btn btn--danger btn--xs" data-suspend="' + u.id + '">' + (u.status === 'suspended' ? T('Restore', 'رجّع') : T('Suspend', 'أوقف')) + '</button></div></td></tr>';
        }).join('') + '</tbody></table></div></div>';
    }

    if (tab === 'projects') {
      var all = Store.state.projects.map(function (p) {
        return { name: p.name, type: p.type, status: p.status, owner: (Store.state.session || {}).email || 'demo@buildora.ai', files: Object.keys(p.files).length, updated: p.updatedAt, id: p.id, local: true };
      });
      var extra = [['Riyadh Dental', 'booking', 'ready', 'hala@ibrahim.sa', 26], ['Market Souq', 'store', 'ready', 'omar@haddadlog.sa', 41], ['Aqar CRM', 'crm', 'draft', 'karim@mostafa.dev', 18], ['Tutor Hub', 'saas', 'ready', 'mariam@cleoclinics.com', 33]];
      content = '<div class="page-head"><div><h1>' + T('Projects', 'المشاريع') + '</h1><p>' + T('Every project on the platform, with the owner and the generated file count.', 'كل مشروع على المنصة، بمالكه وعدد الملفات المولدة.') + '</p></div></div>' +
        '<div class="card"><div class="table-wrap"><table class="table"><thead><tr><th>' + T('Project', 'المشروع') + '</th><th>' + T('Type', 'النوع') + '</th><th>' + T('Owner', 'المالك') + '</th><th class="num">' + T('Files', 'ملفات') + '</th><th>' + T('Status', 'الحالة') + '</th><th>' + T('Updated', 'آخر تحديث') + '</th></tr></thead><tbody>' +
        all.map(function (p) {
          return '<tr><td><a href="#/app/projects/' + p.id + '" style="font-weight:600">' + esc(p.name) + '</a></td><td>' + T(UI.typeMeta(p.type).en, UI.typeMeta(p.type).ar) + '</td><td class="tiny muted">' + esc(p.owner) + '</td><td class="num">' + p.files + '</td><td>' + UI.statusBadge(p.status) + '</td><td class="tiny muted">' + I18N.rel(p.updated) + '</td></tr>';
        }).join('') +
        extra.map(function (x) {
          return '<tr><td style="font-weight:600">' + x[0] + '</td><td>' + T(UI.typeMeta(x[1]).en, UI.typeMeta(x[1]).ar) + '</td><td class="tiny muted">' + x[3] + '</td><td class="num">' + x[4] + '</td><td>' + UI.statusBadge(x[2]) + '</td><td class="tiny muted">' + T('2d ago', 'منذ يومين') + '</td></tr>';
        }).join('') + '</tbody></table></div></div>';
    }

    if (tab === 'revenue') {
      var rows = [
        ['INV-2027-0412', 'Hala Ibrahim', 'business', 1999, 'paid'], ['INV-2027-0411', 'Omar Haddad', 'business', 1999, 'paid'],
        ['INV-2027-0410', 'Nour El-Sayed', 'pro', 899, 'paid'], ['INV-2027-0409', 'Salma Kamal', 'pro', 899, 'pending'],
        ['INV-2027-0408', 'Karim Mostafa', 'starter', 349, 'paid'], ['INV-2027-0407', 'Mariam Fathy', 'starter', 349, 'paid']
      ];
      content = '<div class="page-head"><div><h1>' + T('Revenue', 'الإيرادات') + '</h1><p>' + T('Subscriptions and credit packs, by plan.', 'الاشتراكات وباكات الكريديت، حسب الخطة.') + '</p></div></div>' +
        '<div class="stat-grid">' + statCard(T('MRR', 'الإيراد الشهري'), I18N.money(48260), '+12.4%', 'card') +
          statCard(T('ARR', 'الإيراد السنوي'), I18N.money(579120), '', 'chart') +
          statCard(T('Credit packs', 'باكات الكريديت'), I18N.money(14380), '+8.1%', 'zap') +
          statCard(T('Churn', 'معدل الفقد'), '1.8%', T('trailing 30 days', 'آخر 30 يوم'), 'users') + '</div>' +
        '<div class="split-2 mt-5"><div class="card"><div class="card__head"><h3>' + T('Recent invoices', 'أحدث الفواتير') + '</h3></div><div class="table-wrap"><table class="table"><thead><tr><th>' + T('Invoice', 'الفاتورة') + '</th><th>' + T('Customer', 'العميل') + '</th><th>' + T('Plan', 'الخطة') + '</th><th class="num">' + T('Amount', 'المبلغ') + '</th><th>' + T('Status', 'الحالة') + '</th></tr></thead><tbody>' +
          rows.map(function (r) { return '<tr><td class="mono tiny">' + r[0] + '</td><td>' + r[1] + '</td><td>' + r[2] + '</td><td class="num">' + I18N.money(r[3]) + '</td><td>' + UI.statusBadge(r[4]) + '</td></tr>'; }).join('') + '</tbody></table></div></div>' +
          '<div class="card card--pad"><h3 class="h4">' + T('Revenue by plan', 'الإيراد حسب الخطة') + '</h3>' + [['Business', 24100, 50], ['Pro', 15480, 32], ['Starter', 6290, 13], ['Credit packs', 2390, 5]].map(function (r) {
            return '<div class="usage-row"><span>' + r[0] + '</span><span class="bar"><i style="width:' + r[2] + '%"></i></span><b>' + I18N.money(r[1]) + '</b></div>';
          }).join('') + '</div></div>';
    }

    if (tab === 'ai') {
      content = '<div class="page-head"><div><h1>' + T('AI usage', 'استخدام الذكاء الاصطناعي') + '</h1><p>' + T('Tokens and cost by provider and by agent.', 'التوكنز والتكلفة حسب المزود والوكيل.') + '</p></div></div>' +
        '<div class="grid grid--3">' + [['OpenAI', 'gpt-4o', 62, 18400000, 1284], ['Anthropic', 'claude-sonnet', 27, 8100000, 742], ['Gemini', 'gemini-2.5-pro', 11, 3400000, 318]].map(function (p) {
          return '<div class="card card--pad"><div class="row between"><b>' + p[0] + '</b><span class="badge">' + p[1] + '</span></div>' +
            '<div class="stat__value" style="font-size:22px">' + p[3].toLocaleString() + '</div><div class="tiny muted">' + T('tokens this month', 'توكن الشهر ده') + '</div>' +
            '<div class="progress mt-4"><div class="progress__bar" style="width:' + p[2] + '%"></div></div><div class="row between tiny muted mt-2"><span>' + p[2] + '% ' + T('of spend', 'من الصرف') + '</span><span>' + I18N.money(p[4] * 0.19) + '</span></div></div>';
        }).join('') + '</div>' +
        '<div class="card mt-5"><div class="card__head"><h3>' + T('By agent', 'حسب الوكيل') + '</h3></div><div class="table-wrap"><table class="table"><thead><tr><th>' + T('Agent', 'الوكيل') + '</th><th class="num">' + T('Runs', 'تشغيلات') + '</th><th class="num">' + T('Avg tokens', 'متوسط توكن') + '</th><th class="num">' + T('Cost', 'التكلفة') + '</th></tr></thead><tbody>' +
        [['Planner', 4820, 3100, 1180], ['UI', 4110, 5200, 1640], ['Frontend', 3980, 8800, 2910], ['Backend', 2140, 6400, 980], ['Database', 1980, 2900, 420], ['Testing', 1620, 2100, 260], ['Debugging', 940, 4600, 380], ['Deployment', 880, 900, 60]].map(function (r) {
          return '<tr><td class="strong">' + r[0] + '</td><td class="num">' + I18N.num(r[1]) + '</td><td class="num">' + I18N.num(r[2]) + '</td><td class="num">' + I18N.money(r[3]) + '</td></tr>';
        }).join('') + '</tbody></table></div></div>';
    }

    if (tab === 'workers') {
      content = '<div class="page-head"><div><h1>' + T('Workers', 'العمال') + '</h1><p>' + T('Queues, running jobs and failure rates.', 'الطوابير والوظايف الجارية ونسب الفشل.') + '</p></div></div>' +
        '<div class="split-2"><div class="card card--pad"><h3 class="h4">' + T('Queues', 'الطوابير') + '</h3>' + [['ai-generation', 3, 42, 'ok'], ['project-generator', 1, 18, 'ok'], ['build-worker', 2, 64, 'ok'], ['deployment-worker', 0, 9, 'ok'], ['mobile-build', 1, 5, 'warn'], ['billing-engine', 0, 2, 'ok']].map(function (q) {
          return '<div class="worker"><span class="dep-dot dep-dot--' + q[3] + '"></span><b style="min-width:150px">' + q[0] + '</b><span class="tiny muted">' + q[1] + ' ' + T('active', 'شغال') + '</span><span class="tiny faint" style="margin-inline-start:auto">' + q[2] + ' ' + T('waiting', 'في الانتظار') + '</span></div>';
        }).join('') + '</div>' +
        '<div class="card card--pad"><h3 class="h4">' + T('Health', 'الحالة') + '</h3><dl class="kv mt-4"><dt>Redis</dt><dd><span class="badge badge--ok">' + T('connected', 'متصل') + '</span></dd><dt>PostgreSQL</dt><dd><span class="badge badge--ok">' + T('connected', 'متصل') + '</span></dd>' +
          '<dt>R2 storage</dt><dd><span class="badge badge--ok">' + T('connected', 'متصل') + '</span></dd><dt>Mobile worker</dt><dd><span class="badge badge--warn">' + T('degraded', 'متعثر') + '</span></dd>' +
          '<dt>' + T('Failure rate', 'نسبة الفشل') + '</dt><dd>1.8%</dd><dt>' + T('Median build', 'متوسط البناء') + '</dt><dd>74s</dd></dl></div></div>';
    }

    if (tab === 'flags') {
      content = '<div class="page-head"><div><h1>' + T('Feature flags', 'خصائص المنصة') + '</h1><p>' + T('Turn capabilities on or off for every workspace.', 'شغّل أو أوقف خصائص لكل المساحات.') + '</p></div></div>' +
        '<div class="card card--pad">' + admin.flags.map(function (f) {
          return '<div class="flag-row"><div><b>' + T(f.en, f.ar) + '</b><span>' + T(f.note.en, f.note.ar) + '</span></div><label class="switch"><input type="checkbox" data-flag="' + f.id + '" ' + (f.on ? 'checked' : '') + ' /><span class="switch__track"></span></label></div>';
        }).join('') + '</div>' +
        '<div class="notice mt-5">' + icon('info') + '<div>' + T('Flags are stored locally and change nothing outside this demo.', 'الخصائص بتتخزن محلياً ومش بتغير حاجة خارج الديمو.') + '</div></div>';
    }

    if (tab === 'audit') {
      var acts = Store.state.activity.slice(0, 20).map(function (a) {
        return '<tr><td class="tiny muted mono">' + I18N.date(a.ts, true) + '</td><td><span class="badge">' + esc(a.type) + '</span></td><td>' + esc(a.text) + '</td><td class="tiny muted">' + esc((Store.state.session || {}).email || 'demo@buildora.ai') + '</td></tr>';
      }).join('');
      content = '<div class="page-head"><div><h1>' + T('Audit log', 'سجل التدقيق') + '</h1><p>' + T('Every action taken in this workspace, newest first.', 'كل إجراء في المساحة، الأحدث الأول.') + '</p></div></div>' +
        '<div class="card"><div class="table-wrap"><table class="table"><thead><tr><th>' + T('Time', 'الوقت') + '</th><th>' + T('Type', 'النوع') + '</th><th>' + T('Action', 'الإجراء') + '</th><th>' + T('Actor', 'الفاعل') + '</th></tr></thead><tbody>' + acts + '</tbody></table></div></div>';
    }

    var out = {
      html: shell(tab, T('Super admin', 'الإدارة العليا'), content),
      mount: function (root) {
        var side = root.querySelector('.sidebar'), scrim = root.querySelector('.scrim');
        root.querySelectorAll('[data-sidebar-toggle]').forEach(function (b) {
          b.addEventListener('click', function () { if (side) side.classList.toggle('is-open'); });
        });
        root.querySelectorAll('[data-flag]').forEach(function (i) {
          i.addEventListener('change', function () { Store.toggleFlag(i.getAttribute('data-flag')); UI.toast(T('Flag updated', 'الخاصية اتحدثت'), 'ok'); });
        });
        root.querySelectorAll('[data-plan-for]').forEach(function (s) {
          s.addEventListener('change', function () {
            Store.updateUser(s.getAttribute('data-plan-for'), { plan: s.value });
            UI.toast(T('Plan updated', 'الخطة اتحدثت'), 'ok');
          });
        });
        root.querySelectorAll('[data-suspend]').forEach(function (b) {
          b.addEventListener('click', function () {
            var u = Store.admin().users.filter(function (x) { return x.id === b.getAttribute('data-suspend'); })[0];
            Store.updateUser(u.id, { status: u.status === 'suspended' ? 'active' : 'suspended' });
            UI.toast(T('User updated', 'المستخدم اتحدث'), 'ok');
            Router.refresh();
          });
        });
        root.querySelectorAll('[data-credits-for]').forEach(function (b) {
          b.addEventListener('click', function () {
            var u = Store.admin().users.filter(function (x) { return x.id === b.getAttribute('data-credits-for'); })[0];
            Store.updateUser(u.id, { credits: u.credits + 500 });
            UI.toast(T('500 credits granted', '500 كريديت اتمنحوا'), 'ok');
            Router.refresh();
          });
        });
        var us = root.querySelector('[data-user-search]');
        if (us) us.addEventListener('submit', function (e) { e.preventDefault(); Router.go('/admin?tab=users&q=' + encodeURIComponent(us.q.value.trim())); });
      },
      title: T('Super admin', 'الإدارة العليا') + ' — Buildora AI'
    };
    return out;
  };
})();
