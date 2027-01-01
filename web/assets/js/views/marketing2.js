/* Buildora AI — marketing: templates, integrations, FAQ, about, contact. */
(function () {
  var V = window.Views, esc = UI.esc, icon = UI.icon;

  V.templates = function (ctx) {
    var cat = ctx.query.cat || 'all';
    var q = (ctx.query.q || '').toLowerCase();
    var list = DATA.TEMPLATES.filter(function (t) {
      var okCat = cat === 'all' || t.cat === cat;
      var okQ = !q || (I18N.bi(t.name) + ' ' + I18N.bi(t.desc) + ' ' + t.stack).toLowerCase().indexOf(q) > -1;
      return okCat && okQ;
    });
    var content = '<section class="sec"><div class="wrap">' + MK.secHead(T('Templates', 'القوالب'), T('Start from a working project', 'ابدأ من مشروع شغال'), T('Every template generates a full project: pages, schema, API routes and a deployment config. Clone it, then change it with a sentence.', 'كل قالب بيولّد مشروع كامل: صفحات وقاعدة بيانات وAPIs وإعدادات نشر. خده وعدّله بجملة.')) +
      '<div class="row wrap gap-4 mt-6 between">' +
        '<div class="row wrap gap-3">' + DATA.TEMPLATE_CATS.map(function (c) {
          return '<a class="chip' + (cat === c.id ? ' is-active' : '') + '" href="#/templates?cat=' + c.id + '">' + T(c.en, c.ar) + '</a>';
        }).join('') + '</div>' +
        '<form class="tb-search" data-tpl-search style="max-width:260px;width:100%">' + icon('search') +
          '<input class="input" name="q" placeholder="' + T('Search templates', 'ابحث في القوالب') + '" value="' + esc(ctx.query.q || '') + '" />' +
        '</form>' +
      '</div>' +
      '<div class="tpl-grid mt-6">' + (list.length ? list.map(MK.tplCard).join('') : '<div class="empty" style="grid-column:1/-1">' + icon('search') + '<h4>' + T('No templates match', 'مفيش قوالب مطابقة') + '</h4><p>' + T('Try another category or a shorter search.', 'جرّب قسم تاني أو بحث أقصر.') + '</p></div>') + '</div>' +
      '<div class="notice mt-6">' + icon('info') + '<div>' + T('Cloning a template creates a real project in your workspace with generated files. In this build the files are produced locally by a deterministic generator, not by a model.', 'نسخ قالب بيعمل مشروع حقيقي في مساحتك بملفات مولدة. في النسخة دي الملفات بتتولد محلياً بمولّد ثابت مش بموديل.') + '</div></div>' +
      '</div></section>';
    var out = MK.shell('/templates', content);
    out.mount = function (root) {
      var f = root.querySelector('[data-tpl-search]');
      if (f) f.addEventListener('submit', function (e) {
        e.preventDefault();
        var val = f.querySelector('input').value.trim();
        Router.go('/templates' + (cat !== 'all' ? '?cat=' + cat + '&' : '?') + 'q=' + encodeURIComponent(val));
      });
      root.querySelectorAll('[data-use-tpl]').forEach(function (b) {
        b.addEventListener('click', function () {
          var t = DATA.TEMPLATES.filter(function (x) { return x.id === b.getAttribute('data-use-tpl'); })[0];
          if (!Store.state.session) { Router.go('/login?next=' + encodeURIComponent('/templates')); UI.toast(T('Sign in to clone a template', 'سجّل دخول عشان تنسخ قالب'), 'err'); return; }
          var typeMap = { store: 'store', website: 'website', booking: 'booking', saas: 'saas', crm: 'crm', erp: 'erp', education: 'saas', portfolio: 'website', marketplace: 'store', mobile: 'mobile' };
          b.disabled = true;
          Live.createProject({
            name: I18N.bi(t.name), type: typeMap[t.cat] || 'website', lang: (Store.state.settings && Store.state.settings.lang) || 'en',
            brief: 'Build a ' + (typeMap[t.cat] || 'website') + ' in the style of the ' + t.name.en + ' template: ' + t.stack + '.'
          }).then(function (p) {
            UI.toast(T('Project created on the engine', 'المشروع اتعمل على المحرك'), 'ok');
            Live.build(p.id).catch(function () {});
            Router.go('/app/projects/' + p.id + '/build');
          }).catch(function (err) {
            b.disabled = false;
            UI.toast(T('The engine could not create the project: ', 'المحرك مش قادر ينشئ المشروع: ') + err.message, 'err');
          });
        });
      });
    };
    return out;
  };

  V.integrations = function (ctx) {
    var cat = ctx.query.cat || 'all';
    var list = DATA.INTEGRATIONS.filter(function (i) { return cat === 'all' || i.cat === cat; });
    var content = '<section class="sec"><div class="wrap">' + MK.secHead(T('Integrations', 'التكاملات'), T('Connect the services your business already uses', 'وصّل الخدمات اللي شغلك بيستخدمها'), T('Payments, messaging, storage and automation. You bring the keys; Buildora writes the code against them.', 'مدفوعات ورسائل وتخزين وأتمتة. إنت بتجيب المفاتيح وBuildora بيكتب الكود عليها.')) +
      '<div class="row wrap gap-3 mt-6">' + DATA.INTEGRATION_CATS.map(function (c) {
        return '<a class="chip' + (cat === c.id ? ' is-active' : '') + '" href="#/integrations?cat=' + c.id + '">' + T(c.en, c.ar) + '</a>';
      }).join('') + '</div>' +
      '<div class="grid grid--3 mt-6">' + list.map(function (i) {
        var st = Store.state.integrations[i.id] ? Store.state.integrations[i.id].status : i.status;
        return '<article class="int-card"><div class="row gap-4"><div class="int-card__logo">' + i.mark + '</div><div style="min-width:0"><b style="font-size:14px;display:block">' + i.name + '</b><span class="tiny muted">' + i.region + ' · ' + T(catName(i.cat)[0], catName(i.cat)[1]) + '</span></div>' +
          '<div style="margin-inline-start:auto">' + UI.statusBadge(st) + '</div></div>' +
          '<p class="small muted" style="line-height:1.6">' + esc(I18N.bi(i.desc)) + '</p>' +
          '<div class="row between" style="margin-top:auto;padding-top:10px"><span class="tiny faint mono">' + i.fields.length + ' ' + T('fields', 'حقول') + '</span>' +
          '<a class="btn btn--soft btn--xs" href="#/app/integrations?id=' + i.id + '">' + (st === 'connected' ? T('Manage', 'إدارة') : T('Connect', 'ربط')) + '</a></div></article>';
      }).join('') + '</div>' +
      '<div class="notice mt-6">' + icon('shield') + '<div>' + T('Credentials in this build are stored in your browser only. Nothing is transmitted, and connection tests are simulated.', 'المفاتيح في النسخة دي بتتخزن في متصفحك بس. مفيش حاجة بتتبعت، واختبار الاتصال محاكاة.') + '</div></div>' +
      '</div></section>';
    return MK.shell('/integrations', content);
  };

  function catName(id) {
    var c = DATA.INTEGRATION_CATS.filter(function (x) { return x.id === id; })[0];
    return c ? [c.en, c.ar] : [id, id];
  }

  V.faq = function () {
    var content = '<section class="sec"><div class="wrap" style="max-width:860px">' + MK.secHead(T('FAQ', 'الأسئلة الشائعة'), T('Answers before you sign up', 'إجابات قبل ما تسجّل')) +
      '<div class="faq mt-6">' + DATA.FAQS.map(function (f, i) { return '<details' + (i === 0 ? ' open' : '') + '><summary>' + esc(I18N.bi(f.q)) + '</summary><p>' + esc(I18N.bi(f.a)) + '</p></details>'; }).join('') + '</div>' +
      '<div class="card card--pad mt-7"><div class="row between wrap gap-5"><div><h3 class="h4">' + T('Still stuck?', 'لسه محتاج مساعدة؟') + '</h3><p class="small muted mt-2">' + T('Send a message and a human answers within one working day.', 'ابعت رسالة وحد بشري يرد خلال يوم عمل.') + '</p></div><a class="btn btn--gold" href="#/contact">' + T('Contact us', 'كلّمنا') + '</a></div></div>' +
      '</div></section>';
    return MK.shell('/faq', content);
  };

  V.about = function () {
    var content = '<section class="sec"><div class="wrap">' + MK.secHead(T('About', 'عن المنصة'), T('We got tired of paying agencies for a form', 'زهقنا من دفع مبالغ لوكالات مقابل فورم'), T('Buildora AI started as an internal tool for shipping small business sites in days instead of months. It became a product when three clients asked to use it themselves.', 'Buildora AI بدأت كأداة داخلية لنشر مواقع شغل صغير في أيام بدل شهور. بقت منتج لما تلات عملاء طلبوا يستخدموها بنفسهم.')) +
      '<div class="grid grid--3 mt-6">' +
        [['What we believe', 'إحنا مؤمنين بيه', 'Software should be described, not assembled. A business owner knows what the business needs better than a template does.', 'البرمجيات تتوصف مش تتركّب. صاحب الشغل عارف احتياجاته أكتر من أي قالب.'],
         ['How we build', 'بنبني إزاي', 'Plans before code. Every assumption is visible and editable, and nothing is generated that you cannot read or export.', 'خطة قبل الكود. كل افتراض ظاهر وقابل للتعديل، ومفيش حاجة بتتولد مش قادر تقراها أو تصدّرها.'],
         ['Where we are', 'إحنا فين', 'A small team in Cairo and Riyadh, working in Arabic and English every day. Support answers in both.', 'فريق صغير في القاهرة والرياض، شغال بالعربي والإنجليزي كل يوم. الدعم بيرد باللغتين.']].map(function (c) {
          return '<article class="card card--pad"><h3 class="h4">' + T(c[0], c[1]) + '</h3><p class="muted" style="font-size:13.5px;margin-top:10px;line-height:1.7">' + T(c[2], c[3]) + '</p></article>';
        }).join('') + '</div>' +
      '<div class="split-2 mt-7" style="gap:32px"><div class="card card--pad"><h3 class="h4">' + T('What this page is', 'الصفحة دي إيه') + '</h3><p class="muted small mt-3" style="line-height:1.7">' + T('This is the product site for a platform in active development. The workspace behind it is a working front-end prototype: every screen is navigable and stateful, while generation and deployment are simulated and labelled.', 'دي صفحة منتج لمنصة تحت التطوير. المساحة اللي وراها نموذج واجهة شغال: كل شاشة قابلة للتنقل وبتحفظ حالتها، بينما التوليد والنشر محاكاة ومعلّمين.') + '</p></div>' +
      '<div class="card card--pad"><h3 class="h4">' + T('Get in touch', 'تواصل معانا') + '</h3><p class="muted small mt-3">hello@buildora.ai</p><p class="muted small">' + T('Cairo, Egypt · Riyadh, Saudi Arabia', 'القاهرة، مصر · الرياض، السعودية') + '</p><a class="btn btn--outline btn--sm mt-4" href="#/contact">' + T('Open the contact form', 'افتح نموذج التواصل') + '</a></div></div>' +
      '</div></section>';
    return MK.shell('/about', content);
  };

  V.contact = function () {
    var content = '<section class="sec"><div class="wrap"><div class="contact-grid">' +
      '<div><div class="eyebrow">' + T('Contact', 'تواصل') + '</div><h1 class="display h2" style="margin-top:12px">' + T('Tell us what you are building', 'قول لنا بتبني إيه') + '</h1>' +
        '<p class="lede" style="margin-top:14px">' + T('Sales, support or a bug: one form. We answer in Arabic or English, within one working day.', 'مبيعات أو دعم أو باج: فورم واحد. بنرد بالعربي أو الإنجليزي خلال يوم عمل.') + '</p>' +
        '<form class="card card--pad mt-6" data-contact novalidate style="display:grid;gap:14px">' +
          '<div class="grid grid--2"><div class="field"><label class="label" for="c-name">' + T('Name', 'الاسم') + '</label><input class="input" id="c-name" name="name" autocomplete="name" /><span class="err-msg">' + T('Please enter your name', 'اكتب اسمك') + '</span></div>' +
          '<div class="field"><label class="label" for="c-email">' + T('Email', 'الإيميل') + '</label><input class="input" id="c-email" name="email" type="email" autocomplete="email" /><span class="err-msg">' + T('Enter a valid email', 'اكتب إيميل صحيح') + '</span></div></div>' +
          '<div class="field"><label class="label" for="c-topic">' + T('Topic', 'الموضوع') + '</label><select class="select" id="c-topic" name="topic">' +
            '<option>' + T('Sales question', 'سؤال مبيعات') + '</option><option>' + T('Technical support', 'دعم فني') + '</option><option>' + T('Partnership', 'شراكة') + '</option><option>' + T('Report a bug', 'بلّغ عن باج') + '</option></select></div>' +
          '<div class="field"><label class="label" for="c-msg">' + T('Message', 'الرسالة') + '</label><textarea class="textarea" id="c-msg" name="message" rows="5"></textarea><span class="err-msg">' + T('Write at least 10 characters', 'اكتب 10 حروف على الأقل') + '</span></div>' +
          '<div class="row between wrap gap-4"><span class="tiny muted">' + T('Stored locally in this demo. Nothing is emailed.', 'بيتخزن محلياً في الديمو. مفيش إيميل بيتبعت.') + '</span><button class="btn btn--gold" type="submit">' + T('Send message', 'ابعت الرسالة') + icon('send') + '</button></div>' +
        '</form></div>' +
      '<aside class="card card--pad"><h3 class="h4">' + T('Other ways', 'طرق تانية') + '</h3>' +
        '<div class="col gap-5 mt-4">' +
          '<div class="row gap-4"><span class="proj-ico">' + icon('mail') + '</span><div><b style="font-size:13px;display:block">hello@buildora.ai</b><span class="tiny muted">' + T('Sales and support', 'مبيعات ودعم') + '</span></div></div>' +
          '<div class="row gap-4"><span class="proj-ico">' + icon('whatsapp') + '</span><div><b style="font-size:13px;display:block">WhatsApp</b><span class="tiny muted">' + T('Available on Pro plans', 'متاح في خطط برو') + '</span></div></div>' +
          '<div class="row gap-4"><span class="proj-ico">' + icon('clock') + '</span><div><b style="font-size:13px;display:block">' + T('Sun–Thu, 9:00–18:00 EET', 'الأحد–الخميس، 9–6 بتوقيت القاهرة') + '</b><span class="tiny muted">' + T('One working day response', 'رد خلال يوم عمل') + '</span></div></div>' +
        '</div>' +
        '<div class="divider" style="margin:20px 0"></div>' +
        '<h4 class="h4">' + T('Before you write', 'قبل ما تكتب') + '</h4><p class="small muted mt-2" style="line-height:1.7">' + T('Most questions are answered in the FAQ, including payments, cancellation and who owns the code.', 'أغلب الأسئلة موجودة في صفحة الأسئلة، منها المدفوعات والإلغاء وملكية الكود.') + '</p>' +
        '<a class="btn btn--soft btn--sm btn--block mt-4" href="#/faq">' + T('Read the FAQ', 'اقرا الأسئلة') + '</a></aside>' +
      '</div></div></section>';

    var out = MK.shell('/contact', content);
    out.mount = function (root) {
      var f = root.querySelector('[data-contact]');
      if (!f) return;
      f.addEventListener('submit', function (e) {
        e.preventDefault();
        var name = f.name.value.trim(), email = f.email.value.trim(), msg = f.message.value.trim();
        var ok = true;
        [[f.name, name.length > 1], [f.email, /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)], [f.message, msg.length >= 10]].forEach(function (pair) {
          var field = pair[0].closest('.field');
          field.classList.toggle('has-error', !pair[1]);
          if (!pair[1]) ok = false;
        });
        if (!ok) { UI.toast(T('Check the highlighted fields', 'راجع الحقول المعلّمة'), 'err'); return; }
        Store.contact({ name: name, email: email, topic: f.topic.value, message: msg });
        f.reset();
        f.innerHTML = '<div class="empty" style="padding:34px 10px"><div class="empty__icon">' + icon('checkCircle') + '</div><h4>' + T('Message saved', 'الرسالة اتسجلت') + '</h4><p>' + T('In this demo the message is stored in your browser, not emailed. A real deployment would deliver it to the support inbox.', 'في الديمو الرسالة بتتخزن في متصفحك مش بتتبعت بإيميل. النسخة الحقيقية بتوصلها لصندوق الدعم.') + '</p><a class="btn btn--soft btn--sm" href="#/contact">' + T('Send another', 'ابعت تاني') + '</a></div>';
        UI.toast(T('Message saved locally', 'الرسالة اتسجلت محلياً'), 'ok');
      });
    };
    return out;
  };
})();
