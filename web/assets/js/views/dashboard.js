/* Buildora AI — app shell and workspace screens. */
(function () {
  var V = window.Views, esc = UI.esc, icon = UI.icon;

  var NAV = [
    { group: ['Workspace', 'المساحة'], items: [
      { p: '/app/overview', icon: 'home', en: 'Overview', ar: 'نظرة عامة' },
      { p: '/app/projects', icon: 'layers', en: 'My projects', ar: 'مشاريعي' },
      { p: '/app/projects/new', icon: 'plus', en: 'Create project', ar: 'مشروع جديد' },
      { p: '/app/deployments', icon: 'rocket', en: 'Deployments', ar: 'النشر' }
    ] },
    { group: ['Account', 'الحساب'], items: [
      { p: '/app/credits', icon: 'zap', en: 'Credits', ar: 'الكريديت' },
      { p: '/app/usage', icon: 'chart', en: 'Usage', ar: 'الاستخدام' },
      { p: '/app/subscription', icon: 'card', en: 'Subscription', ar: 'الاشتراك' },
      { p: '/app/billing', icon: 'file', en: 'Billing', ar: 'الفواتير' }
    ] },
    { group: ['Resources', 'المصادر'], items: [
      { p: '/app/templates', icon: 'grid', en: 'Templates', ar: 'القوالب' },
      { p: '/app/integrations', icon: 'puzzle', en: 'Integrations', ar: 'التكاملات' },
      { p: '/app/notifications', icon: 'bell', en: 'Notifications', ar: 'الإشعارات' },
      { p: '/app/activity', icon: 'clock', en: 'Activity', ar: 'النشاط' },
      { p: '/app/settings', icon: 'settings', en: 'Settings', ar: 'الإعدادات' }
    ] }
  ];

  window.AppShell = {
    render: function (o) {
      var s = Store.state, sess = s.session || { name: 'Guest', email: '', plan: 'free' };
      var unread = Store.unread();
      var navHtml = NAV.map(function (g) {
        return '<div class="sb-group">' + T(g.group[0], g.group[1]) + '</div>' + g.items.map(function (i) {
          var active = o.active === i.p || (i.p !== '/app/overview' && o.active && o.active.indexOf(i.p) === 0);
          return '<a class="sb-link' + (active ? ' is-active' : '') + '" href="#' + i.p + '">' + icon(i.icon) + '<span>' + T(i.en, i.ar) + '</span>' +
            (i.p === '/app/notifications' && unread ? '<span class="badge" data-unread>' + unread + '</span>' : '') + '</a>';
        }).join('');
      }).join('') + (sess.isAdmin ? '<div class="sb-group">' + T('Platform', 'المنصة') + '</div><a class="sb-link' + (o.active === '/admin' ? ' is-active' : '') + '" href="#/admin">' + icon('shield') + '<span>' + T('Super admin', 'الإدارة العليا') + '</span></a>' : '');

      return '<div class="app">' +
        '<aside class="sidebar">' +
          '<a class="sb-brand brand" href="#/app/overview"><span class="brand__mark">' + UI.logoMark() + '</span><span class="brand__name">Buildora <b>AI</b></span></a>' +
          '<button class="sb-ws" data-go="/app/settings"><span class="avatar">' + UI.initials(s.settings.workspace) + '</span><span class="grow truncate" style="text-align:start">' + esc(s.settings.workspace) + '</span>' + icon('chevronDown') + '</button>' +
          '<nav class="sb-nav">' + navHtml + '</nav>' +
          '<div class="sb-foot"><div class="sb-user" data-go="/app/settings"><span class="avatar">' + UI.initials(sess.name) + '</span>' +
            '<span class="grow" style="min-width:0"><span class="sb-user__name truncate" data-session-name>' + esc(sess.name) + '</span><span class="sb-user__plan" data-session-plan>' + esc(sess.plan) + ' · ' + T('workspace', 'مساحة') + '</span></span>' +
            '<button class="icon-btn" data-logout title="' + T('Sign out', 'خروج') + '" style="color:rgba(247,240,227,.6)">' + icon('logout') + '</button></div></div>' +
        '</aside>' +
        '<div class="scrim"></div>' +
        '<div class="main">' +
          '<header class="topbar">' +
            '<button class="icon-btn mobile-only" data-sidebar-toggle aria-label="Menu">' + icon('menu') + '</button>' +
            '<div style="min-width:0"><div class="tb-crumb">' + (o.crumb || T('Workspace', 'المساحة')) + '</div><div class="tb-title truncate">' + (o.title || '') + '</div></div>' +
            '<form class="tb-search" data-global-search>' + icon('search') + '<input class="input" name="q" placeholder="' + T('Search projects', 'ابحث في المشاريع') + '" aria-label="' + T('Search projects', 'ابحث في المشاريع') + '" /></form>' +
            '<div class="tb-actions">' +
              '<a class="tb-credits" href="#/app/credits" title="' + T('AI credits', 'كريديت الذكاء الاصطناعي') + '">' + icon('zap') + '<span data-credits>' + I18N.num(s.credits.balance) + '</span><span class="hide-sm">' + T('credits', 'كريديت') + '</span></a>' +
              '<a class="icon-btn tb-bell" href="#/app/notifications" aria-label="' + T('Notifications', 'الإشعارات') + '">' + icon('bell') + (unread ? '<span class="dot-unread" data-unread>' + unread + '</span>' : '<span class="dot-unread" data-unread style="display:none"></span>') + '</a>' +
              '<button class="icon-btn" data-theme-toggle aria-label="' + T('Toggle theme', 'تبديل الوضع') + '"><span data-theme-icon></span></button>' +
              '<button class="icon-btn" data-lang-toggle aria-label="' + T('Switch language', 'تغيير اللغة') + '"><span data-lang-label style="font-size:12.5px;font-weight:600">ع</span></button>' +
              (o.actions || '') +
            '</div>' +
          '</header>' +
          '<main class="content' + (o.flush ? ' content--flush' : '') + '">' + o.content + '</main>' +
        '</div></div>';
    },
    mount: function (root) {
      var lo = root.querySelector('[data-logout]');
      if (lo) lo.addEventListener('click', function (e) {
        e.stopPropagation();
        UI.confirm({ title: T('Sign out?', 'تسجيل خروج؟'), body: T('Your local workspace stays saved in this browser.', 'مساحتك المحلية بتفضل محفوظة في المتصفح.'), confirm: T('Sign out', 'خروج') }).then(function (yes) {
          if (yes) { Store.logout(); Router.go('/'); }
        });
      });
      var gs = root.querySelector('[data-global-search]');
      if (gs) gs.addEventListener('submit', function (e) { e.preventDefault(); Router.go('/app/projects?q=' + encodeURIComponent(gs.q.value.trim())); });
    }
  };

  function stat(label, value, delta, iconName, tone) {
    return '<div class="stat"><div class="stat__label">' + icon(iconName) + label + '</div><div class="stat__value">' + value + '</div>' +
      (delta ? '<div class="stat__delta ' + (tone || '') + '">' + delta + '</div>' : '') + '</div>';
  }

  function projRow(p) {
    var tm = UI.typeMeta(p.type);
    return '<div class="proj-row"><span class="proj-ico">' + icon(tm.icon) + '</span>' +
      '<div class="proj-main"><a class="proj-name" href="#/app/projects/' + p.id + '">' + esc(p.name) + '</a><div class="proj-sub">' + T(tm.en, tm.ar) + ' · ' + esc(p.framework) + ' · ' + I18N.rel(p.updatedAt) + '</div></div>' +
      '<div class="proj-meta"><span>' + Object.keys(p.files || {}).length + ' ' + T('files', 'ملف') + '</span><span>' + p.creditsUsed + ' ' + T('credits', 'كريديت') + '</span></div>' +
      UI.statusBadge(p.status) +
      '<div class="row gap-2">' +
        '<a class="btn btn--soft btn--xs" href="#/app/projects/' + p.id + '/build">' + T('Open', 'افتح') + '</a>' +
        '<a class="icon-btn" href="#/app/projects/' + p.id + '/editor" title="' + T('Visual editor', 'المحرر المرئي') + '">' + icon('layout') + '</a>' +
        '<a class="icon-btn" href="#/app/projects/' + p.id + '/code" title="' + T('Code', 'الكود') + '">' + icon('code') + '</a>' +
      '</div></div>';
  }

  V.overview = function (ctx) {
    var s = Store.state, ps = s.projects;
    var live = ps.filter(function (p) { return p.status === 'ready'; }).length;
    var used = 2000 - s.credits.balance;
    var pct = Math.min(100, Math.round(used / 2000 * 100));
    var recent = ps.slice(0, 4).map(projRow).join('');
    var acts = s.activity.slice(0, 6).map(function (a) {
      return '<div class="list__item"><span class="proj-ico" style="width:30px;height:30px">' + icon(a.type === 'deploy' ? 'rocket' : a.type === 'build' ? 'wand' : a.type === 'edit' ? 'edit' : a.type === 'create' ? 'plus' : 'info') + '</span>' +
        '<div style="min-width:0"><div style="font-size:12.5px">' + esc(a.text) + '</div><div class="tiny faint">' + I18N.rel(a.ts) + '</div></div></div>';
    }).join('');

    var content = (ctx.query.welcome ? '<div class="notice" style="margin-bottom:18px">' + icon('sparkles') + '<div><strong>' + T('Welcome to Buildora.', 'أهلاً في Buildora.') + '</strong> ' + T('You have 50 credits. Start with a prompt, or clone a template if you want a running start.', 'عندك 50 كريديت. ابدأ بوصف، أو انسخ قالب لو عايز بداية أسرع.') + '</div></div>' : '') +
      '<div class="page-head"><div><h1>' + T('Good evening, ', 'مساء الخير، ') + esc((s.session.name || '').split(' ')[0]) + '</h1>' +
        '<p>' + T('Here is what is happening across your workspace.', 'ده اللي بيحصل في مساحتك.') + '</p></div>' +
        '<div class="page-head__actions"><a class="btn btn--outline btn--sm" href="#/app/deployments">' + icon('rocket') + T('Deployments', 'النشر') + '</a>' +
        '<a class="btn btn--gold btn--sm" href="#/app/projects/new">' + icon('plus') + T('New project', 'مشروع جديد') + '</a></div></div>' +

      '<div class="stat-grid">' +
        stat(T('Projects', 'المشاريع'), I18N.num(ps.length), '<span>' + live + ' ' + T('ready to deploy', 'جاهز للنشر') + '</span>', 'layers', 'up') +
        stat(T('AI credits', 'كريديت AI'), I18N.num(s.credits.balance), '<span>' + pct + '% ' + T('of monthly allowance used', 'من الحد الشهري مستخدم') + '</span>', 'zap', '') +
        stat(T('Deployments', 'عمليات النشر'), I18N.num(s.deployments.length), '<span>' + s.deployments.filter(function (d) { return d.status === 'ready'; }).length + ' ' + T('live', 'شغال') + '</span>', 'rocket', 'up') +
        stat(T('Plan', 'الخطة'), T(String(s.session.plan).toUpperCase(), String(s.session.plan).toUpperCase()), '<a href="#/app/subscription" style="color:var(--gold-3)">' + T('Manage plan', 'إدارة الخطة') + '</a>', 'card', '') +
      '</div>' +

      '<div class="split-2 mt-5">' +
        '<div class="card"><div class="card__head"><h3>' + T('Recent projects', 'أحدث المشاريع') + '</h3><a class="btn btn--ghost btn--xs" href="#/app/projects">' + T('View all', 'شوف الكل') + '</a></div>' +
          (recent || '<div class="empty">' + icon('layers') + '<h4>' + T('No projects yet', 'مفيش مشاريع') + '</h4><a class="btn btn--gold btn--sm" href="#/app/projects/new">' + T('Create one', 'اعمل واحد') + '</a></div>') + '</div>' +
        '<div class="col gap-5">' +
          '<div class="card card--pad"><div class="row between"><h3 class="h4">' + T('Credit usage', 'استهلاك الكريديت') + '</h3><span class="tiny muted">' + T('this cycle', 'الدورة دي') + '</span></div>' +
            '<div class="row between mt-4" style="align-items:baseline"><b style="font-size:22px">' + I18N.num(used) + '</b><span class="small muted">/ 2,000</span></div>' +
            '<div class="progress mt-3"><div class="progress__bar" style="width:' + pct + '%"></div></div>' +
            '<div class="row between mt-3 tiny muted"><span>' + T('Resets in 18 days', 'بيتجدد بعد 18 يوم') + '</span><a href="#/app/credits" style="color:var(--gold-3)">' + T('Buy credits', 'اشتري كريديت') + '</a></div></div>' +
          '<div class="card"><div class="card__head"><h3>' + T('Activity', 'النشاط') + '</h3><a class="btn btn--ghost btn--xs" href="#/app/activity">' + T('All', 'الكل') + '</a></div>' + acts + '</div>' +
        '</div>' +
      '</div>' +

      '<div class="notice mt-5">' + icon('info') + '<div><strong>' + T('This is a front-end demo.', 'دي واجهة ديمو.') + '</strong> ' + T('Projects, credits and deployments are stored in your browser. Generation and deployment are simulated and labelled wherever they appear.', 'المشاريع والكريديت والنشر بيتخزنوا في متصفحك. التوليد والنشر محاكاة ومعلّمين في كل مكان يظهروا فيه.') + '</div></div>';

    return { html: AppShell.render({ active: '/app/overview', title: T('Overview', 'نظرة عامة'), crumb: T('Workspace', 'المساحة'), content: content, actions: '' }), mount: AppShell.mount, title: 'Overview — Buildora AI' };
  };

  V.projects = function (ctx) {
    var q = (ctx.query.q || '').toLowerCase();
    var f = ctx.query.status || 'all';
    var ps = Store.state.projects.filter(function (p) {
      var okQ = !q || (p.name + ' ' + p.type + ' ' + p.framework).toLowerCase().indexOf(q) > -1;
      var okF = f === 'all' || p.status === f;
      return okQ && okF;
    });
    var content = '<div class="page-head"><div><h1>' + T('My projects', 'مشاريعي') + '</h1><p>' + T('Everything you have generated, with its files and deployments.', 'كل اللي ولّدته، بملفاته وعمليات نشره.') + '</p></div>' +
      '<div class="page-head__actions"><a class="btn btn--gold btn--sm" href="#/app/projects/new">' + icon('plus') + T('New project', 'مشروع جديد') + '</a></div></div>' +
      '<div class="row wrap gap-3 between mb-4">' +
        '<div class="row wrap gap-3">' +
          [['all', 'All', 'الكل'], ['ready', 'Ready', 'جاهز'], ['draft', 'Draft', 'مسودة']].map(function (x) {
            return '<a class="chip' + (f === x[0] ? ' is-active' : '') + '" href="#/app/projects?status=' + x[0] + (q ? '&q=' + encodeURIComponent(q) : '') + '">' + T(x[1], x[2]) + '</a>';
          }).join('') +
        '</div>' +
        '<form class="tb-search" data-proj-search style="max-width:280px;width:100%">' + icon('search') + '<input class="input" name="q" value="' + esc(ctx.query.q || '') + '" placeholder="' + T('Search by name or stack', 'ابحث بالاسم أو التقنية') + '" /></form>' +
      '</div>' +
      '<div class="card">' + (ps.length ? ps.map(projRow).join('') : '<div class="empty">' + icon('layers') + '<h4>' + T('No projects match', 'مفيش مشاريع مطابقة') + '</h4><p>' + T('Clear the filter or create a new project.', 'امسح الفلتر أو اعمل مشروع جديد.') + '</p><a class="btn btn--gold btn--sm" href="#/app/projects/new">' + T('New project', 'مشروع جديد') + '</a></div>') + '</div>';
    var out = { html: AppShell.render({ active: '/app/projects', title: T('My projects', 'مشاريعي'), crumb: T('Workspace', 'المساحة'), content: content }), mount: AppShell.mount, title: 'Projects — Buildora AI' };
    var baseMount = out.mount;
    out.mount = function (root) {
      baseMount(root);
      var f2 = root.querySelector('[data-proj-search]');
      if (f2) f2.addEventListener('submit', function (e) { e.preventDefault(); Router.go('/app/projects?status=' + f + '&q=' + encodeURIComponent(f2.q.value.trim())); });
    };
    return out;
  };

  V.projectNew = function () {
    var types = DATA.PROJECT_TYPES.map(function (t, i) {
      return '<button type="button" class="type-card' + (i === 0 ? ' is-active' : '') + '" data-type="' + t.id + '">' + icon(t.icon) + '<b>' + T(t.en, t.ar) + '</b><span>' + T(t.descEn, t.descAr) + '</span></button>';
    }).join('');
    var content = '<div class="page-head"><div><h1>' + T('Create a project', 'مشروع جديد') + '</h1><p>' + T('Pick a type, describe the business, then review the plan before anything is generated.', 'اختار النوع، اوصف الشغل، وراجع الخطة قبل التوليد.') + '</p></div></div>' +
      '<form data-create style="max-width:920px">' +
        '<div class="card card--pad"><label class="label">' + T('Project type', 'نوع المشروع') + '</label><div class="type-grid mt-3">' + types + '</div></div>' +
        '<div class="card card--pad mt-4" style="display:grid;gap:16px">' +
          '<div class="grid grid--2">' +
            '<div class="field"><label class="label" for="n-name">' + T('Project name', 'اسم المشروع') + '</label><input class="input" id="n-name" name="name" placeholder="' + T('Atelier Nour', 'أتيليه نور') + '" /><span class="err-msg">' + T('Give the project a name', 'اكتب اسم المشروع') + '</span></div>' +
            '<div class="field"><label class="label" for="n-lang">' + T('Primary language', 'اللغة الأساسية') + '</label><select class="select" id="n-lang" name="lang"><option value="en">English (LTR)</option><option value="ar">العربية (RTL)</option></select></div>' +
          '</div>' +
          '<div class="grid grid--2">' +
            '<div class="field"><label class="label" for="n-fw">' + T('Framework', 'التقنية') + '</label><select class="select" id="n-fw" name="framework"><option>Next.js</option><option>Astro</option><option>NestJS + React</option><option>Flutter</option></select></div>' +
            '<div class="field"><label class="label" for="n-tpl">' + T('Start from', 'ابدأ من') + '</label><select class="select" id="n-tpl" name="template"><option value="">' + T('Blank project', 'مشروع فاضي') + '</option>' + DATA.TEMPLATES.map(function (t) { return '<option value="' + t.id + '">' + esc(t.name.en) + '</option>'; }).join('') + '</select></div>' +
          '</div>' +
          '<div class="field"><label class="label" for="n-prompt">' + T('Describe the business', 'اوصف الشغل') + '</label>' +
            '<textarea class="textarea" id="n-prompt" name="prompt" rows="5" placeholder="' + T('A women\'s clothing store in Cairo. 40 products, size guide, card and wallet payments, WhatsApp order confirmation, Arabic first with English.', 'متجر ملابس نسائية في القاهرة. 40 منتج، دليل مقاسات، دفع بالكارت والمحفظة، تأكيد طلب واتساب، عربي أولاً مع إنجليزي.') + '"></textarea>' +
            '<span class="hint">' + T('Mention the customer, the offer, and what should happen after a purchase.', 'اذكر العميل والعرض واللي يحصل بعد الشراء.') + '</span></div>' +
          '<div class="row wrap gap-3">' +
            [['E-commerce store with Paymob and Tabby', 'متجر إلكتروني مع بايموب وتابي'], ['Clinic booking with WhatsApp reminders', 'حجوزات عيادة مع تذكير واتساب'], ['Team dashboard for inventory and invoices', 'لوحة فريق للمخزون والفواتير']].map(function (ex) {
              return '<button type="button" class="chip" data-example="' + esc(ex[0]) + '">' + icon('sparkles', 13) + T(ex[0], ex[1]) + '</button>';
            }).join('') +
          '</div>' +
        '</div>' +
        '<div class="row between wrap gap-4 mt-5"><span class="small muted">' + icon('info', 14) + ' ' + T('Generation is simulated in this build. The plan and files are produced locally.', 'التوليد محاكاة في النسخة دي. الخطة والملفات بتتولد محلياً.') + '</span>' +
          '<div class="row gap-3"><a class="btn btn--ghost" href="#/app/projects">' + T('Cancel', 'إلغاء') + '</a><button class="btn btn--gold" type="submit">' + T('Create and plan', 'اعمل وخطط') + icon('arrowRight') + '</button></div></div>' +
      '</form>';

    return {
      html: AppShell.render({ active: '/app/projects/new', title: T('Create project', 'مشروع جديد'), crumb: T('Workspace', 'المساحة'), content: content }),
      mount: function (root) {
        AppShell.mount(root);
        var form = root.querySelector('[data-create]');
        var selected = 'website';
        root.querySelectorAll('[data-type]').forEach(function (b) {
          b.addEventListener('click', function () {
            root.querySelectorAll('[data-type]').forEach(function (x) { x.classList.remove('is-active'); });
            b.classList.add('is-active');
            selected = b.getAttribute('data-type');
            var fw = form.framework;
            fw.value = selected === 'mobile' ? 'Flutter' : 'Next.js';
          });
        });
        root.querySelectorAll('[data-example]').forEach(function (b) {
          b.addEventListener('click', function () { form.prompt.value = b.getAttribute('data-example'); form.prompt.focus(); });
        });
        form.addEventListener('submit', function (e) {
          e.preventDefault();
          var name = form.name.value.trim();
          var prompt = form.prompt.value.trim();
          if (name.length < 2) { form.name.closest('.field').classList.add('has-error'); UI.toast(T('Name the project first', 'اكتب اسم المشروع الأول'), 'err'); return; }
          form.name.closest('.field').classList.remove('has-error');
          var submit = form.querySelector('[type="submit"]');
          var label = submit ? submit.innerHTML : '';
          if (submit) { submit.disabled = true; submit.innerHTML = '<span class="spin"></span>' + T('Creating', 'جاري الإنشاء'); }
          // The project is created on the engine, so its builder is always the live one.
          Live.createProject({
            name: name, type: selected, lang: form.lang.value,
            brief: prompt || 'A ' + selected + ' project called ' + name
          }).then(function (created) {
            // start the real build straight away, so the builder opens on work in progress
            Live.build(created.id).catch(function () {});
            Router.go('/app/projects/' + created.id + '/build');
          }).catch(function (err) {
            if (submit) { submit.disabled = false; submit.innerHTML = label; }
            UI.toast(T('The engine could not create the project: ', 'المحرك مش قادر ينشئ المشروع: ') + err.message, 'err');
          });
        });
      },
      title: 'Create project — Buildora AI'
    };
  };
})();
