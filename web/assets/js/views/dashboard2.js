/* Buildora AI — credits, usage, subscription, billing. */
(function () {
  var V = window.Views, esc = UI.esc, icon = UI.icon;

  function page(o) {
    return { html: AppShell.render(o), mount: AppShell.mount, title: o.docTitle || (o.title + ' — Buildora AI') };
  }

  var PACKS = [
    { id: 'p500', credits: 500, price: 199, en: 'Small top-up', ar: 'باك صغير' },
    { id: 'p2000', credits: 2000, price: 649, en: 'Most chosen', ar: 'الأكثر اختياراً' },
    { id: 'p6000', credits: 6000, price: 1599, en: 'Heavy builder', ar: 'بناء كثيف' }
  ];

  V.credits = function () {
    var c = Store.credits();
    var packs = PACKS.map(function (p) {
      return '<article class="plan' + (p.id === 'p2000' ? ' plan--featured' : '') + '"><div class="plan__name">' + T(p.en, p.ar) + '</div>' +
        '<div class="plan__price"><b>' + I18N.num(p.credits) + '</b><span>' + T('credits', 'كريديت') + '</span></div>' +
        '<p class="plan__desc">' + I18N.money(p.price) + ' ' + T('one time', 'مرة واحدة') + '</p>' +
        '<ul class="plan__list"><li>' + icon('check') + '<span>' + T('Never expires', 'مش بتنتهي') + '</span></li><li>' + icon('check') + '<span>' + T('Used after your monthly allowance', 'بتتستخدم بعد الحد الشهري') + '</span></li></ul>' +
        '<button class="btn ' + (p.id === 'p2000' ? 'btn--gold' : 'btn--outline') + ' btn--block btn--sm" data-buy="' + p.id + '">' + T('Buy pack', 'اشتري الباك') + '</button></article>';
    }).join('');
    var ledger = c.ledger.slice(0, 12).map(function (l) {
      return '<tr><td>' + I18N.date(l.ts, true) + '</td><td>' + esc(l.reason) + '</td><td class="num ' + (l.delta > 0 ? 'gold' : '') + '"><b>' + (l.delta > 0 ? '+' : '') + I18N.num(l.delta) + '</b></td><td class="num">' + I18N.num(c.balance) + '</td></tr>';
    }).join('');

    var content = '<div class="page-head"><div><h1>' + T('AI credits', 'كريديت الذكاء الاصطناعي') + '</h1><p>' + T('Credits are spent on planning, generation and revision. Deployments are free.', 'الكريديت بيتصرف على التخطيط والتوليد والتعديل. النشر مجاني.') + '</p></div></div>' +
      '<div class="split-2"><div class="col gap-5">' +
        '<div class="card card--pad"><div class="row between wrap gap-4"><div><div class="tiny muted">' + T('Balance', 'الرصيد') + '</div><div style="font-size:34px;font-weight:600;letter-spacing:-.02em">' + I18N.num(c.balance) + '</div>' +
          '<div class="small muted">' + T('of 2,000 monthly credits left', 'من 2000 كريديت شهرياً') + '</div></div>' +
          '<div style="text-align:end"><span class="badge badge--gold">' + T('Pro plan', 'خطة برو') + '</span><div class="tiny muted mt-3">' + T('Resets 19 Jan 2027', 'يتجدد 19 يناير 2027') + '</div></div></div>' +
          '<div class="progress mt-5"><div class="progress__bar" style="width:' + Math.min(100, Math.round((2000 - c.balance) / 2000 * 100)) + '%"></div></div></div>' +
        '<div class="card"><div class="card__head"><h3>' + T('Transactions', 'الحركات') + '</h3><span class="tiny muted">' + T('last 12', 'آخر 12') + '</span></div>' +
          '<div class="table-wrap"><table class="table"><thead><tr><th>' + T('Date', 'التاريخ') + '</th><th>' + T('Reason', 'السبب') + '</th><th class="num">' + T('Change', 'التغيير') + '</th><th class="num">' + T('Balance', 'الرصيد') + '</th></tr></thead><tbody>' + ledger + '</tbody></table></div></div>' +
      '</div>' +
      '<div class="col gap-5"><div class="card card--pad"><h3 class="h4">' + T('Buy a top-up', 'اشتري باك') + '</h3><p class="small muted mt-2">' + T('Packs are added to your balance immediately and do not expire.', 'الباكات بتتضاف لرصيدك فوراً ومش بتنتهي.') + '</p>' +
        '<div class="col gap-4 mt-4">' + PACKS.map(function (p) {
          return '<button class="btn btn--soft" data-buy="' + p.id + '" style="justify-content:space-between"><span>' + I18N.num(p.credits) + ' ' + T('credits', 'كريديت') + '</span><b>' + I18N.money(p.price) + '</b></button>';
        }).join('') + '</div>' +
        '<div class="notice notice--warn mt-4">' + icon('alert') + '<div>' + T('Simulated purchase. No payment is taken in this build; the balance updates locally so you can test the flow.', 'شراء محاكاة. مفيش دفع بيتم في النسخة دي؛ الرصيد بيتحدث محلياً عشان تجرب المسار.') + '</div></div></div>' +
      '<div class="card card--pad"><h3 class="h4">' + T('How credits are spent', 'الكريديت بيتصرف إزاي') + '</h3><ul class="col gap-4 mt-3 small muted" style="line-height:1.6">' +
        [['Plan a project — 5 credits', 'تخطيط مشروع — 5 كريديت'], ['Full build — 40 to 80 credits', 'بناء كامل — 40 إلى 80 كريديت'], ['Revision after the build — 10 credits', 'تعديل بعد البناء — 10 كريديت'], ['Deployments and previews — free', 'النشر والمعاينة — مجاني']].map(function (x) {
          return '<li class="row gap-3">' + icon('check', 14) + T(x[0], x[1]) + '</li>';
        }).join('') + '</ul></div></div></div>';

    var out = page({ active: '/app/credits', title: T('Credits', 'الكريديت'), crumb: T('Account', 'الحساب'), content: content });
    var base = out.mount;
    out.mount = function (root) {
      base(root);
      root.querySelectorAll('[data-buy]').forEach(function (b) {
        b.addEventListener('click', function () {
          var p = PACKS.filter(function (x) { return x.id === b.getAttribute('data-buy'); })[0];
          UI.confirm({ title: T('Buy ' + p.credits + ' credits?', 'تشتري ' + p.credits + ' كريديت؟'), body: T('This is a simulated purchase of ' + I18N.money(p.price) + '. No payment method is charged in this demo.', 'ده شراء محاكاة بقيمة ' + I18N.money(p.price) + '. مفيش وسيلة دفع بتتخصم في الديمو.'), confirm: T('Confirm purchase', 'تأكيد الشراء') }).then(function (yes) {
            if (!yes) return;
            Store.addCredits(p.credits, 'Top-up pack — ' + p.credits + ' credits');
            Store.addInvoice('Credit top-up', p.price);
            UI.toast(T('Credits added', 'الكريديت اتضاف'), 'ok');
            Router.refresh();
          });
        });
      });
    };
    return out;
  };

  V.usage = function () {
    var s = Store.state;
    var days = [];
    for (var i = 13; i >= 0; i--) {
      var d = new Date(); d.setDate(d.getDate() - i);
      var seed = (d.getDate() * 37 + d.getMonth() * 11) % 100;
      days.push({ d: d, v: 10 + Math.round(seed * 0.9) });
    }
    var max = Math.max.apply(null, days.map(function (x) { return x.v; }));
    var chart = days.map(function (x) {
      return '<i style="height:' + Math.round(x.v / max * 100) + '%" title="' + I18N.date(x.d) + ' · ' + x.v + '"></i>';
    }).join('');
    var byProject = s.projects.map(function (p) {
      var pct = Math.round(p.creditsUsed / 400 * 100);
      return '<div class="usage-row"><span class="truncate">' + esc(p.name) + '</span><span class="bar"><i style="width:' + Math.min(100, pct) + '%"></i></span><b>' + I18N.num(p.creditsUsed) + '</b></div>';
    }).join('');

    var content = '<div class="page-head"><div><h1>' + T('Usage', 'الاستخدام') + '</h1><p>' + T('What your workspace consumed in the last 14 days.', 'اللي مساحتك استهلكته في آخر 14 يوم.') + '</p></div>' +
      '<div class="page-head__actions"><a class="btn btn--outline btn--sm" href="#/app/billing">' + icon('download') + T('Export CSV', 'تصدير CSV') + '</a></div></div>' +
      '<div class="stat-grid">' +
        ['Credits used|1,240|زap', 'Builds this month|9', 'Deployments|5', 'API calls|18,420'].map(function () { return ''; }).join('') +
        '<div class="stat"><div class="stat__label">' + icon('zap') + T('Credits used', 'كريديت مستخدم') + '</div><div class="stat__value">1,240</div><div class="stat__delta">' + T('62% of allowance', '62% من الحد') + '</div></div>' +
        '<div class="stat"><div class="stat__label">' + icon('wand') + T('Builds', 'عمليات بناء') + '</div><div class="stat__value">9</div><div class="stat__delta up">' + T('+3 vs last month', '+3 عن الشهر اللي فات') + '</div></div>' +
        '<div class="stat"><div class="stat__label">' + icon('rocket') + T('Deployments', 'عمليات نشر') + '</div><div class="stat__value">' + s.deployments.length + '</div><div class="stat__delta">' + T('all environments', 'كل البيئات') + '</div></div>' +
        '<div class="stat"><div class="stat__label">' + icon('server') + T('API calls', 'استدعاءات API') + '</div><div class="stat__value">18,420</div><div class="stat__delta up">' + T('within plan', 'داخل الخطة') + '</div></div>' +
      '</div>' +
      '<div class="split-2 mt-5"><div class="card card--pad"><div class="row between"><h3 class="h4">' + T('Credits per day', 'الكريديت يوم بيوم') + '</h3><span class="tiny muted">' + T('14 days', '14 يوم') + '</span></div>' +
        '<div class="mini-chart mt-5">' + chart + '</div><div class="chart-legend"><span>' + I18N.date(days[0].d) + '</span><span>' + I18N.date(days[days.length - 1].d) + '</span></div></div>' +
        '<div class="card card--pad"><h3 class="h4">' + T('By project', 'حسب المشروع') + '</h3><div class="mt-3">' + byProject + '</div></div></div>' +
      '<div class="notice mt-5">' + icon('info') + '<div>' + T('Usage numbers in this build are generated for the demo and do not reflect real API traffic.', 'أرقام الاستخدام في النسخة دي مولّدة للديمو ومش بتعكس ترافيك حقيقي.') + '</div></div>';
    return page({ active: '/app/usage', title: T('Usage', 'الاستخدام'), crumb: T('Account', 'الحساب'), content: content });
  };

  V.subscription = function () {
    var current = Store.state.session.plan;
    var plans = DATA.PLANS.filter(function (p) { return p.m != null; }).map(function (p) {
      var isCur = current === p.id;
      return '<article class="plan' + (isCur ? ' plan--featured' : '') + '">' +
        (isCur ? '<span class="plan__tag badge badge--gold">' + T('Current plan', 'خطتك الحالية') + '</span>' : '') +
        '<div class="plan__name">' + I18N.bi(p.name) + '</div><div class="plan__price"><b>' + I18N.money(p.m) + '</b><span>' + T('/month', '/شهر') + '</span></div>' +
        '<ul class="plan__list">' + p.features.map(function (f) { return '<li>' + icon('check') + '<span>' + esc(I18N.bi(f)) + '</span></li>'; }).join('') + '</ul>' +
        (isCur ? '<button class="btn btn--soft btn--block" disabled>' + T('Current plan', 'الخطة الحالية') + '</button>'
          : '<button class="btn ' + (p.popular ? 'btn--gold' : 'btn--outline') + ' btn--block" data-plan="' + p.id + '">' + T('Switch to ' + I18N.bi(p.name), 'حوّل لـ' + I18N.bi(p.name)) + '</button>') + '</article>';
    }).join('');

    var content = '<div class="page-head"><div><h1>' + T('Subscription', 'الاشتراك') + '</h1><p>' + T('Your plan, its limits, and what happens when you change it.', 'خطتك وحدودها واللي يحصل لما تغيرها.') + '</p></div></div>' +
      '<div class="card card--pad" style="margin-bottom:18px"><div class="row between wrap gap-5"><div><div class="tiny muted">' + T('Current plan', 'الخطة الحالية') + '</div>' +
        '<div class="row gap-4" style="margin-top:6px"><b style="font-size:22px">' + T(current.toUpperCase(), current.toUpperCase()) + '</b><span class="badge badge--ok">' + T('Active', 'نشطة') + '</span></div>' +
        '<div class="small muted mt-2">' + I18N.money(899) + T(' / month · renews 19 Jan 2027', ' / شهر · يتجدد 19 يناير 2027') + '</div></div>' +
        '<div class="row gap-3"><a class="btn btn--outline btn--sm" href="#/app/billing">' + T('Invoices', 'الفواتير') + '</a><a class="btn btn--outline btn--sm" href="#/app/credits">' + T('Buy credits', 'اشتري كريديت') + '</a></div></div></div>' +
      '<div class="plans mt-5">' + plans + '</div>' +
      '<div class="card card--pad mt-5"><div class="row between wrap gap-4"><div><h3 class="h4">' + T('Cancel subscription', 'إلغاء الاشتراك') + '</h3><p class="small muted mt-2" style="max-width:520px">' + T('The plan stays active until the end of the paid period, then drops to Free. Projects above the Free limit become read-only and are not deleted.', 'الخطة تفضل شغالة لآخر الفترة المدفوعة وبعدها تنزل للمجاني. المشاريع الزيادة تبقى للقراءة فقط ومش بتتمسح.') + '</p></div>' +
        '<button class="btn btn--danger btn--sm" data-cancel>' + T('Cancel plan', 'إلغاء الخطة') + '</button></div></div>' +
      '<div class="notice mt-5">' + icon('alert') + '<div>' + T('Plan changes are simulated in this build: your workspace switches plan locally, no charge is created and no card is stored.', 'تغيير الخطط محاكاة في النسخة دي: مساحتك بتتحول محلياً، مفيش خصم بيتعمل ومفيش كارت بيتخزن.') + '</div></div>';

    var out = page({ active: '/app/subscription', title: T('Subscription', 'الاشتراك'), crumb: T('Account', 'الحساب'), content: content });
    var base = out.mount;
    out.mount = function (root) {
      base(root);
      root.querySelectorAll('[data-plan]').forEach(function (b) {
        b.addEventListener('click', function () {
          var id = b.getAttribute('data-plan');
          UI.confirm({ title: T('Switch plan?', 'تحويل الخطة؟'), body: T('Your workspace will move to the ' + id + ' plan in this demo. No payment is taken.', 'مساحتك هتتحول لخطة ' + id + ' في الديمو. مفيش دفع بيتم.'), confirm: T('Switch plan', 'حوّل الخطة') }).then(function (yes) {
            if (!yes) return;
            Store.setPlan(id);
            UI.toast(T('Plan updated', 'الخطة اتحدثت'), 'ok');
            Router.refresh();
          });
        });
      });
      var cancel = root.querySelector('[data-cancel]');
      if (cancel) cancel.addEventListener('click', function () {
        UI.confirm({ title: T('Cancel the subscription?', 'تلغي الاشتراك؟'), body: T('Access continues until 19 Jan 2027. This demo only marks the plan as cancelled.', 'الوصول مستمر لحد 19 يناير 2027. الديمو بيعلّم الخطة كملغية بس.'), danger: true, confirm: T('Cancel plan', 'إلغاء') }).then(function (yes) {
          if (!yes) return;
          Store.notify('Subscription cancelled', 'Access continues until 19 Jan 2027, then the workspace moves to Free.', 'billing');
          Store.log('billing', 'Cancelled the Pro subscription');
          UI.toast(T('Subscription cancelled at period end', 'الاشتراك هيتلغي في آخر الفترة'), 'ok');
          Router.refresh();
        });
      });
    };
    return out;
  };

  V.billing = function () {
    var inv = Store.invoices();
    var rows = inv.map(function (i) {
      return '<tr><td class="mono">' + i.id + '</td><td>' + I18N.date(i.ts) + '</td><td>' + esc(i.plan) + '</td><td class="num">' + I18N.money(i.amount) + '</td><td>' + UI.statusBadge(i.status) + '</td><td class="tiny muted">' + esc(i.method) + '</td>' +
        '<td><div class="inv-actions"><button class="btn btn--ghost btn--xs" data-inv="' + i.id + '">' + T('Download', 'تحميل') + '</button></div></td></tr>';
    }).join('');
    var content = '<div class="page-head"><div><h1>' + T('Billing', 'الفواتير') + '</h1><p>' + T('Invoices, payment method and billing details.', 'الفواتير ووسيلة الدفع وبيانات الفوترة.') + '</p></div></div>' +
      '<div class="split-2"><div class="card"><div class="card__head"><h3>' + T('Invoices', 'الفواتير') + '</h3><span class="tiny muted">' + inv.length + ' ' + T('records', 'سجل') + '</span></div>' +
        '<div class="table-wrap"><table class="table"><thead><tr><th>' + T('Invoice', 'الفاتورة') + '</th><th>' + T('Date', 'التاريخ') + '</th><th>' + T('Plan', 'الخطة') + '</th><th class="num">' + T('Amount', 'المبلغ') + '</th><th>' + T('Status', 'الحالة') + '</th><th>' + T('Method', 'الطريقة') + '</th><th></th></tr></thead><tbody>' + rows + '</tbody></table></div></div>' +
        '<div class="col gap-5"><div class="card card--pad"><div class="row between"><h3 class="h4">' + T('Payment method', 'وسيلة الدفع') + '</h3>' + icon('card') + '</div>' +
          '<div class="row gap-4 mt-4"><span class="proj-ico">' + icon('card') + '</span><div><b style="font-size:13px;display:block">Paymob · card •••• 4417</b><span class="tiny muted">' + T('Expires 09/2028', 'تنتهي 09/2028') + '</span></div><span class="badge badge--ok" style="margin-inline-start:auto">' + T('Default', 'افتراضي') + '</span></div>' +
          '<button class="btn btn--outline btn--sm btn--block mt-4" data-add-card>' + T('Add payment method', 'أضف وسيلة دفع') + '</button>' +
          '<p class="tiny muted mt-3">' + T('Card details are never stored in this demo.', 'بيانات الكارت مش بتتخزن في الديمو.') + '</p></div>' +
        '<div class="card card--pad"><h3 class="h4">' + T('Billing details', 'بيانات الفوترة') + '</h3><dl class="kv mt-4"><dt>' + T('Workspace', 'المساحة') + '</dt><dd>' + esc(Store.state.settings.workspace) + '</dd>' +
          '<dt>' + T('Email', 'الإيميل') + '</dt><dd>' + esc(Store.state.settings.email) + '</dd><dt>' + T('Country', 'الدولة') + '</dt><dd>Egypt (EG)</dd><dt>' + T('Currency', 'العملة') + '</dt><dd>EGP</dd><dt>' + T('VAT', 'ضريبة القيمة المضافة') + '</dt><dd>14% ' + T('included', 'مشمولة') + '</dd></dl>' +
          '<button class="btn btn--ghost btn--sm btn--block mt-4" data-go="/app/settings">' + T('Edit details', 'عدّل البيانات') + '</button></div></div></div>';

    var out = page({ active: '/app/billing', title: T('Billing', 'الفواتير'), crumb: T('Account', 'الحساب'), content: content });
    var base = out.mount;
    out.mount = function (root) {
      base(root);
      root.querySelectorAll('[data-inv]').forEach(function (b) {
        b.addEventListener('click', function () {
          var i = Store.invoices().filter(function (x) { return x.id === b.getAttribute('data-inv'); })[0];
          var text = 'BUILDORA AI — INVOICE\n\nInvoice: ' + i.id + '\nDate: ' + I18N.date(i.ts) + '\nPlan: ' + i.plan + '\nAmount: ' + I18N.money(i.amount) + '\nStatus: ' + i.status + '\nMethod: ' + i.method + '\n\nBuildora AI, Cairo, Egypt\nVAT included.\n\nThis invoice was generated by a demo build and is not a tax document.';
          UI.download(i.id + '.txt', text);
          UI.toast(T('Invoice downloaded', 'الفاتورة اتحملت'), 'ok');
        });
      });
      var add = root.querySelector('[data-add-card]');
      if (add) add.addEventListener('click', function () {
        UI.modal({
          title: T('Add a payment method', 'أضف وسيلة دفع'),
          body: '<div class="field"><label class="label">' + T('Card number', 'رقم الكارت') + '</label><input class="input input--mono" value="4242 4242 4242 4242" readonly /></div>' +
            '<div class="grid grid--2 mt-4"><div class="field"><label class="label">' + T('Expiry', 'الانتهاء') + '</label><input class="input" value="09/28" readonly /></div><div class="field"><label class="label">CVC</label><input class="input" value="•••" readonly /></div></div>' +
            '<div class="notice notice--warn mt-4">' + icon('alert') + '<div>' + T('Test card only. No card is stored or charged in this demo.', 'كارت تجريبي بس. مفيش كارت بيتخزن أو بيتخصم في الديمو.') + '</div></div>',
          footer: '<button class="btn btn--ghost btn--sm" data-close>Cancel</button><button class="btn btn--gold btn--sm" data-save>Save method</button>',
          onMount: function (panel) {
            panel.querySelector('[data-save]').addEventListener('click', function () { UI.closeModal(); UI.toast(T('Test payment method saved', 'وسيلة دفع تجريبية اتحفظت'), 'ok'); });
          }
        });
      });
    };
    return out;
  };
})();
