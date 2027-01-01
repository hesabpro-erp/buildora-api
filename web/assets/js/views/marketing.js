/* Buildora AI — marketing shell, home, features, how it works, pricing. */
(function () {
  var V = window.Views;
  var esc = UI.esc, icon = UI.icon;

  var NAV = [
    ['/features', 'Features', 'المميزات'],
    ['/templates', 'Templates', 'القوالب'],
    ['/integrations', 'Integrations', 'التكاملات'],
    ['/pricing', 'Pricing', 'الأسعار'],
    ['/blog', 'Blog', 'المدونة'],
    ['/faq', 'FAQ', 'الأسئلة']
  ];

  function brand() {
    return '<a class="brand" href="#/"><span class="brand__mark">' + UI.logoMark() + '</span><span class="brand__name">Buildora <b>AI</b></span></a>';
  }

  function navBar(active) {
    return '<header class="mk-nav"><div class="mk-nav__in">' + brand() +
      '<nav class="mk-links" aria-label="Main">' + NAV.map(function (n) {
        return '<a class="mk-link' + (active === n[0] ? ' is-active' : '') + '" href="#' + n[0] + '">' + T(n[1], n[2]) + '</a>';
      }).join('') + '</nav>' +
      '<div class="mk-actions">' +
        '<button class="icon-btn" data-lang-toggle title="' + T('Switch language', 'تغيير اللغة') + '" aria-label="' + T('Switch language', 'تغيير اللغة') + '"><span data-lang-label style="font-weight:600;font-size:13px">ع</span></button>' +
        '<button class="icon-btn" data-theme-toggle title="' + T('Toggle theme', 'تبديل الوضع') + '" aria-label="' + T('Toggle theme', 'تبديل الوضع') + '"><span data-theme-icon></span></button>' +
        (Store.state.session
          ? '<a class="btn btn--ghost btn--sm" href="#/app/overview">' + T('Dashboard', 'لوحة التحكم') + '</a>'
          : '<a class="btn btn--ghost btn--sm mk-btn--hide" href="#/login">' + T('Sign in', 'دخول') + '</a>') +
        '<a class="btn btn--gold btn--sm" href="#/register">' + T('Start free', 'ابدأ مجاناً') + '</a>' +
        '<button class="icon-btn mk-burger" data-mk-menu aria-label="Menu">' + icon('menu') + '</button>' +
      '</div></div>' +
      '<div class="mk-drawer">' + NAV.map(function (n) { return '<a href="#' + n[0] + '">' + T(n[1], n[2]) + '</a>'; }).join('') +
        '<div class="row gap-4"><a class="btn btn--outline btn--sm grow" href="#/login">' + T('Sign in', 'دخول') + '</a><a class="btn btn--gold btn--sm grow" href="#/register">' + T('Start free', 'ابدأ مجاناً') + '</a></div></div>' +
      '</header>';
  }

  function footBar() {
    return '<footer class="mk-foot"><div class="mk-foot__in">' +
      '<div class="mk-foot__grid">' +
        '<div><div class="brand" style="margin-bottom:14px"><span class="brand__mark">' + UI.logoMark() + '</span><span class="brand__name">Buildora <b>AI</b></span></div>' +
          '<p style="font-size:13px;max-width:280px;line-height:1.7">' + T('Describe a business in Arabic or English. Get a working website, store or app with source code you own.', 'اوصف شغلك بالعربي أو الإنجليزي. خد موقع أو متجر أو تطبيق شغال بكود تملكه.') + '</p>' +
          '<div class="row gap-3" style="margin-top:16px">' +
            ['twitter', 'linkedin', 'instagram'].map(function (s) { return '<a href="#/contact" class="icon-btn" style="border:1px solid rgba(247,240,227,.16)" aria-label="' + s + '">' + icon(s) + '</a>'; }).join('') +
          '</div></div>' +
        '<div><h4>' + T('Product', 'المنتج') + '</h4>' +
          '<a href="#/features">' + T('Features', 'المميزات') + '</a><a href="#/templates">' + T('Templates', 'القوالب') + '</a><a href="#/integrations">' + T('Integrations', 'التكاملات') + '</a><a href="#/pricing">' + T('Pricing', 'الأسعار') + '</a></div>' +
        '<div><h4>' + T('Company', 'الشركة') + '</h4>' +
          '<a href="#/about">' + T('About', 'عن المنصة') + '</a><a href="#/blog">' + T('Blog', 'المدونة') + '</a><a href="#/contact">' + T('Contact', 'تواصل') + '</a><a href="#/faq">' + T('FAQ', 'الأسئلة') + '</a></div>' +
        '<div><h4>' + T('Legal', 'قانوني') + '</h4>' +
          '<a href="#/privacy">' + T('Privacy', 'الخصوصية') + '</a><a href="#/terms">' + T('Terms', 'الشروط') + '</a>' +
          '<a href="#/login">' + T('Sign in', 'دخول') + '</a><a href="#/register">' + T('Create account', 'حساب جديد') + '</a></div>' +
      '</div>' +
      '<div class="mk-foot__bottom"><span>© ' + new Date().getFullYear() + ' Buildora AI · Cairo, Egypt</span>' +
        '<span>' + T('Arabic and English · One build', 'عربي وإنجليزي · نسخة واحدة') + '</span></div>' +
      '</div></footer>';
  }

  function shell(active, content) {
    return { html: '<div class="mk">' + navBar(active) + '<main id="main">' + content + '</main>' + footBar() + '</div>' };
  }

  function secHead(eyebrow, title, sub, center) {
    return '<div class="sec-head' + (center ? ' sec-head--center' : '') + '">' +
      '<div class="eyebrow">' + eyebrow + '</div><h2 class="display h2">' + title + '</h2>' +
      (sub ? '<p class="lede">' + sub + '</p>' : '') + '</div>';
  }

  var FEATURES = [
    ['wand', 'AI site generation from a prompt', 'توليد موقع من وصف', 'Write what the business does. Buildora plans the pages, writes the components and wires the data.', 'اكتب شغلك بيعمل إيه. Buildora يخطط الصفحات ويكتب المكونات ويربط البيانات.'],
    ['calendar', 'Booking and appointments', 'حجز ومواعيد', 'Service catalog, availability rules, reminders and a calendar your staff can actually read.', 'خدمات وقواعد إتاحة وتذكيرات وتقويم فريقك يقدر يقراه.'],
    ['card', 'Payments with local providers', 'مدفوعات ببوابات محلية', 'Paymob, Fawry, Moyasar, Tap and Tabby out of the box, plus Stripe and PayPal.', 'بايموب وفوري وميسر وتاب وتابي جاهزين، مع Stripe وPayPal.'],
    ['whatsapp', 'WhatsApp notifications', 'تنبيهات واتساب', 'Order confirmations, booking reminders and a chat button on every generated site.', 'تأكيد طلبات وتذكير حجوزات وزر محادثة في كل موقع.'],
    ['globe', 'Arabic and English with RTL', 'عربي وإنجليزي مع RTL', 'Both languages ship in one build. Layouts flip, fonts switch, numbers stay readable.', 'اللغتين في نسخة واحدة. التصميم يتقلب والخطوط تتغير والأرقام تفضل مقروءة.'],
    ['sparkles', 'AI agents that keep working', 'وكلاء AI بيكملوا شغل', 'Follow-ups, weekly reports and support replies run on a schedule you set.', 'متابعات وتقارير أسبوعية وردود دعم بتشتغل بجدول تحدده.']
  ];

  V.home = function () {
    var stats = DATA.STATS.map(function (s) {
      return '<div><div style="font-family:var(--font-display);font-size:30px;line-height:1">' + s.v + '</div><div class="small muted" style="margin-top:6px">' + T(s.en, s.ar) + '</div></div>';
    }).join('');

    var feat = FEATURES.slice(0, 6).map(function (f) {
      return '<article class="feat"><div class="feat__icon">' + icon(f[0]) + '</div><h3>' + T(f[1], f[2]) + '</h3><p>' + T(f[3], f[4]) + '</p></article>';
    }).join('');

    var steps = [
      ['Describe it', 'اوصفه', 'Tell Buildora what the business does, who it serves and what should happen when someone buys. Arabic or English.', 'قول لـBuildora شغلك بيعمل إيه ولمين ولازم يحصل إيه لما حد يشتري. عربي أو إنجليزي.'],
      ['Review the plan', 'راجع الخطة', 'You get pages, data tables and integrations in plain language before a single file is written. Edit anything that is wrong.', 'بتاخد الصفحات وجداول البيانات والتكاملات بلغة واضحة قبل ما يتكتب أي ملف. عدّل اللي غلط.'],
      ['Ship it', 'انشره', 'Open the visual editor or the code editor, deploy to a preview URL, then connect your domain when it is ready.', 'افتح المحرر المرئي أو محرر الكود، انشر على رابط معاينة، ووصّل دومينك لما يبقى جاهز.']
    ].map(function (s, i) {
      return '<div class="step"><div class="step__n">0' + (i + 1) + '</div><div><h3>' + T(s[0], s[1]) + '</h3><p>' + T(s[2], s[3]) + '</p></div></div>';
    }).join('');

    var plans = ['free', 'pro', 'business'].map(function (id) {
      var p = DATA.PLANS.filter(function (x) { return x.id === id; })[0];
      return planCard(p, false);
    }).join('');

    var quotes = DATA.TESTIMONIALS.map(function (t) {
      return '<figure class="card card--pad" style="margin:0;display:flex;flex-direction:column;gap:14px">' +
        '<div class="stars">' + [1, 2, 3, 4, 5].map(function () { return icon('star'); }).join('') + '</div>' +
        '<blockquote style="margin:0;font-size:14px;line-height:1.7;color:var(--text-2)">"' + esc(I18N.bi(t.quote)) + '"</blockquote>' +
        '<figcaption class="row gap-4" style="margin-top:auto"><span class="avatar">' + t.initials + '</span><span><b style="display:block;font-size:13px">' + esc(I18N.bi(t.name)) + '</b><span class="tiny muted">' + esc(I18N.bi(t.role)) + '</span></span></figcaption></figure>';
    }).join('');

    var faqs = DATA.FAQS.slice(0, 5).map(function (f, i) {
      return '<details' + (i === 0 ? ' open' : '') + '><summary>' + esc(I18N.bi(f.q)) + '</summary><p>' + esc(I18N.bi(f.a)) + '</p></details>';
    }).join('');

    var content =
      '<section class="hero"><div class="wrap"><div class="hero__grid">' +
        '<div class="hero__copy">' +
          '<div class="eyebrow">' + T('AI website & app builder', 'بناء مواقع وتطبيقات بالذكاء الاصطناعي') + '</div>' +
          '<h1 class="display h1">' + T('Describe your business.', 'اوصف شغلك.') + ' <em>' + T('Get a website that works.', 'خد موقع شغال.') + '</em></h1>' +
          '<p class="hero__sub">' + T('No code. No designer. Tell Buildora what you do in Arabic or English and it builds the pages, the database, the payments and the WhatsApp follow-up.', 'من غير كود ومن غير مصمم. قول لـBuildora شغلك بيعمل إيه بالعربي أو الإنجليزي وهو يبني الصفحات وقاعدة البيانات والمدفوعات ومتابعة الواتساب.') + '</p>' +
          '<div class="hero__cta"><a class="btn btn--gold btn--lg" href="#/register">' + T('Start free', 'ابدأ مجاناً') + icon('arrowRight') + '</a>' +
            '<a class="btn btn--outline btn--lg" href="#/login?demo=1">' + T('See the demo', 'شوف الديمو') + '</a></div>' +
          '<div class="hero__meta">' +
            '<span>' + icon('check') + T('50 free credits', '50 كريديت مجاناً') + '</span>' +
            '<span>' + icon('check') + T('No card needed', 'بدون كارت') + '</span>' +
            '<span>' + icon('check') + T('Source code is yours', 'الكود ملكك') + '</span>' +
          '</div>' +
        '</div>' +
        heroVisual() +
      '</div></div></section>' +

      '<section class="sec sec--tight" style="padding-top:0"><div class="wrap"><div class="logos">' +
        ['Atelier Nour', 'Cleo Clinics', 'Haddad Logistics', 'Studio Adel', 'Kamal Co', 'Ibrahim Group'].map(function (n) { return '<span>' + n + '</span>'; }).join('') +
      '</div></div></section>' +

      '<section class="sec sec--ivory2"><div class="wrap"><div class="grid grid--4" style="gap:26px">' + stats + '</div></div></section>' +

      '<section class="sec"><div class="wrap">' + secHead(T('What you get', 'اللي بتاخده'), T('Everything a small business needs, generated together', 'كل اللي شغل صغير محتاجه، بيتولد مع بعض'), T('Not a page builder bolted onto a form. Pages, data, payments and messaging come from the same plan.', 'مش أداة صفحات مركّبة على فورم. الصفحات والبيانات والمدفوعات والرسائل كلها من نفس الخطة.')) +
        '<div class="feat-grid mt-6">' + feat + '</div></div></section>' +

      '<section class="sec sec--navy"><div class="wrap"><div class="split-2" style="align-items:center;gap:40px">' +
        '<div>' + secHead(T('How it works', 'بيشتغل إزاي'), T('Three steps, and the first one is a sentence', 'تلات خطوات، وأولها جملة واحدة'), T('You stay in control of the plan. Buildora does the typing.', 'إنت ماسك الخطة. Buildora بيكتب.')) +
          '<a class="btn btn--on-dark mt-5" href="#/how-it-works">' + T('See the full flow', 'شوف الخطوات بالتفصيل') + icon('arrowRight') + '</a></div>' +
        '<div class="steps">' + steps + '</div></div></div></section>' +

      '<section class="sec"><div class="wrap">' + secHead(T('Templates', 'القوالب'), T('Start from a plan that already works', 'ابدأ من خطة شغالة'), T('Clone a template, then change it with a sentence. Every template is a real project, not a screenshot.', 'خد قالب وعدّله بجملة. كل قالب مشروع حقيقي مش صورة.'), true) +
        '<div class="tpl-grid mt-6">' + DATA.TEMPLATES.slice(0, 3).map(tplCard).join('') + '</div>' +
        '<div class="center mt-6"><a class="btn btn--outline" href="#/templates">' + T('Browse all 12 templates', 'اتفرج على 12 قالب') + '</a></div></div></section>' +

      '<section class="sec sec--ivory2"><div class="wrap">' + secHead(T('Integrations', 'التكاملات'), T('Payments and messaging that actually work here', 'مدفوعات ورسائل شغالة فعلاً هنا'), T('Connect your own keys. Buildora writes the code against the provider you chose.', 'وصّل مفاتيحك. Buildora بيكتب الكود على البوابة اللي اخترتها.'), true) +
        '<div class="row wrap gap-4 mt-6" style="justify-content:center">' + DATA.INTEGRATIONS.slice(0, 10).map(function (i) {
          return '<a class="chip" href="#/integrations" style="height:42px;padding:0 16px;font-size:13px"><b style="color:var(--gold-3)">' + i.mark + '</b> ' + i.name + '</a>';
        }).join('') + '</div></div></section>' +

      '<section class="sec"><div class="wrap">' + secHead(T('Pricing', 'الأسعار'), T('Start free. Pay when it earns its keep.', 'ابدأ مجاناً. ادفع لما يستاهل.'), T('Prices in Egyptian pounds, billed monthly. Cancel any time from the billing page.', 'الأسعار بالجنيه المصري، فاتورة شهرية. تلغي في أي وقت من صفحة الفواتير.'), true) +
        '<div class="plans mt-6">' + plans + '</div>' +
        '<div class="center mt-6"><a class="btn btn--ghost" href="#/pricing">' + T('Compare every plan', 'قارن كل الخطط') + icon('arrowRight') + '</a></div></div></section>' +

      '<section class="sec sec--ivory2"><div class="wrap">' + secHead(T('Customers', 'العملاء'), T('Small teams, shipped fast', 'فرق صغيرة، بتطلع بسرعة'), '', true) +
        '<div class="grid grid--3 mt-6">' + quotes + '</div></div></section>' +

      '<section class="sec"><div class="wrap"><div class="split-2" style="gap:40px">' +
        '<div>' + secHead(T('FAQ', 'الأسئلة'), T('Questions people ask before signing up', 'أسئلة بتتكرر قبل التسجيل')) + '</div>' +
        '<div class="faq">' + faqs + '</div></div></div></section>' +

      '<section class="sec" style="padding-top:0"><div class="wrap"><div class="cta-band"><h2 class="display h2">' + T('Your next project is a paragraph away.', 'مشروعك الجاي على بعد فقرة.') + '</h2>' +
        '<p>' + T('Create an account, describe the business, and watch the plan appear. You can delete everything in one click.', 'اعمل حساب، اوصف الشغل، وشوف الخطة بتظهر. وتقدر تمسح كل حاجة بضغطة.') + '</p>' +
        '<div class="row gap-4"><a class="btn btn--gold btn--lg" href="#/register">' + T('Start free', 'ابدأ مجاناً') + icon('arrowRight') + '</a>' +
        '<a class="btn btn--on-dark btn--lg" href="#/contact">' + T('Talk to us', 'كلّمنا') + '</a></div></div></div></section>';

    var out = shell('/', content);
    out.title = 'Buildora AI — Describe it. Ship it.';
    out.mount = heroMount;
    return out;
  };

  function heroVisual() {
    return '<div class="shot"><div class="shot__stage" data-shot>' +
      '<div class="shot__ring" data-depth="18" style="top:-40px;inset-inline-end:-30px"></div>' +
      '<div class="shot__browser" data-depth="6">' +
        '<div class="shot__bar"><div class="shot__dots"><i></i><i></i><i></i></div><div class="shot__url">' + icon('lock', 10) + 'atelier-nour.buildora.app</div></div>' +
        '<div class="shot__body" style="padding:0">' + miniSite() + '</div>' +
      '</div>' +
      '<div class="shot__chip" data-depth="26" style="top:22%;inset-inline-start:-26px">' + icon('sparkles') + T('Plan ready · 6 pages', 'الخطة جاهزة · 6 صفحات') + '</div>' +
      '<div class="shot__chip" data-depth="34" style="bottom:24%;inset-inline-end:-24px">' + icon('code') + T('142 files generated', '142 ملف اتولدوا') + '</div>' +
      '<div class="shot__toast" data-depth="16">' +
        '<span style="width:26px;height:26px;border-radius:50%;background:#25D366;display:grid;place-items:center;color:#fff">' + icon('whatsapp', 15) + '</span>' +
        '<span style="font-size:11px;line-height:1.35"><b style="display:block">' + T('Booking confirmed', 'تم تأكيد الحجز') + '</b><span style="color:#6B7A90">' + T('Sent on WhatsApp', 'اتبعت على واتساب') + '</span></span>' +
      '</div></div></div>';
  }

  function miniSite() {
    return '<div style="background:#F7F0E3;padding:0;direction:rtl;font-family:Cairo,system-ui">' +
      '<div style="display:flex;align-items:center;justify-content:space-between;padding:12px 16px;border-bottom:1px solid rgba(10,22,40,.08)">' +
        '<b style="font-size:12px;color:#0A1628">أتيليه نور</b>' +
        '<div style="display:flex;gap:12px;font-size:9.5px;color:#5B6A7E"><span>المتجر</span><span>الجديد</span><span>تواصل</span></div>' +
        '<span style="background:#D4AF5F;color:#0A1628;font-size:9px;font-weight:700;padding:5px 10px;border-radius:99px">اشتري</span></div>' +
      '<div style="padding:24px 20px 18px;text-align:center">' +
        '<div style="font-size:9px;letter-spacing:.14em;color:#B8944A;font-weight:700">مجموعة الشتاء</div>' +
        '<h3 style="font-family:Cairo,sans-serif;font-size:19px;margin:8px 0 0;color:#0A1628;line-height:1.35">ملابس تفضل معاك<br>أكتر من موسم</h3>' +
        '<p style="font-size:10px;color:#5B6A7E;margin:8px auto 0;max-width:230px;line-height:1.6">قطع محدودة، أقمشة طبيعية، وتوصيل لكل المحافظات في 2-4 أيام.</p>' +
        '<div style="display:flex;gap:6px;justify-content:center;margin-top:14px"><span style="background:#0A1628;color:#F7F0E3;font-size:9px;padding:7px 13px;border-radius:99px">اتفرج على المجموعة</span><span style="border:1px solid rgba(10,22,40,.2);color:#0A1628;font-size:9px;padding:7px 13px;border-radius:99px">مقاسات</span></div>' +
      '</div>' +
      '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;padding:0 16px 18px">' +
        ['#E4DACA', '#D9CBB4', '#EDE3D2'].map(function (c, i) {
          return '<div style="background:#fff;border:1px solid rgba(10,22,40,.08);border-radius:8px;overflow:hidden;height:92px"><div style="height:50px;background:' + c + '"></div><div style="padding:6px 7px;overflow:hidden"><div style="font-size:8.5px;color:#0A1628;font-weight:600">' + ['قميص كتان', 'توت باج', 'شال صوف'][i] + '</div><div style="font-size:8px;color:#B8944A;margin-top:2px">' + ['890', '420', '650'][i] + ' ج.م</div></div></div>';
        }).join('') +
      '</div></div>';
  }

  function heroMount(root) {
    var stage = root.querySelector('[data-shot]');
    if (!stage) return;
    var layers = Array.prototype.slice.call(stage.querySelectorAll('[data-depth]'));
    var tx = 0, ty = 0, cx = 0, cy = 0, raf = null;
    var hero = root.querySelector('.hero');

    function frame() {
      if (!document.body.contains(stage)) { raf = null; return; }
      cx += (tx - cx) * 0.075;
      cy += (ty - cy) * 0.075;
      layers.forEach(function (l) {
        var d = parseFloat(l.getAttribute('data-depth')) || 10;
        l.style.transform = 'translate3d(' + (cx * d).toFixed(2) + 'px,' + (cy * d).toFixed(2) + 'px,0)';
      });
      stage.style.transform = 'rotateX(' + (-cy * 4).toFixed(2) + 'deg) rotateY(' + (cx * 5).toFixed(2) + 'deg)';
      raf = requestAnimationFrame(frame);
    }
    function onMove(e) {
      var r = hero.getBoundingClientRect();
      tx = ((e.clientX - r.left) / r.width - 0.5) * 2;
      ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
    }
    hero.addEventListener('mousemove', onMove);
    hero.addEventListener('mouseleave', function () { tx = 0; ty = 0; });
    raf = requestAnimationFrame(frame);
  }

  function tplCard(t) {
    var pal = { primary: '#0A1628', accent: t.accent, bg: '#F7F0E3' };
    var thumb = '<svg viewBox="0 0 160 100" preserveAspectRatio="none" aria-hidden="true">' +
      '<rect width="160" height="100" fill="' + pal.primary + '"/>' +
      '<rect x="0" y="0" width="160" height="10" fill="rgba(255,255,255,.06)"/>' +
      '<rect x="12" y="20" width="60" height="5" rx="2" fill="' + pal.accent + '"/>' +
      '<rect x="12" y="31" width="90" height="4" rx="2" fill="rgba(247,240,227,.5)"/>' +
      '<rect x="12" y="39" width="70" height="4" rx="2" fill="rgba(247,240,227,.3)"/>' +
      '<rect x="12" y="52" width="34" height="9" rx="4" fill="' + pal.accent + '"/>' +
      '<rect x="104" y="18" width="44" height="46" rx="4" fill="rgba(247,240,227,.12)"/>' +
      '<rect x="12" y="72" width="40" height="18" rx="3" fill="rgba(247,240,227,.1)"/>' +
      '<rect x="58" y="72" width="40" height="18" rx="3" fill="rgba(247,240,227,.1)"/>' +
      '<rect x="104" y="72" width="44" height="18" rx="3" fill="rgba(247,240,227,.1)"/>' +
      '</svg>';
    return '<article class="tpl"><a class="tpl__thumb" href="#/templates">' + thumb + '</a>' +
      '<div class="tpl__body"><div class="row between"><h3>' + esc(I18N.bi(t.name)) + '</h3><span class="badge badge--gold">' + (t.plan === 'free' ? T('Free', 'مجاني') : T('Pro', 'برو')) + '</span></div>' +
      '<p>' + esc(I18N.bi(t.desc)) + '</p>' +
      '<div class="tpl__foot"><span class="tiny muted mono">' + t.stack + '</span><button class="btn btn--soft btn--xs" data-use-tpl="' + t.id + '">' + T('Use template', 'استخدم القالب') + '</button></div></div></article>';
  }

  function planCard(p, yearly) {
    var price = p.m == null ? T('Custom', 'مخصص') : I18N.money(yearly ? p.y : p.m);
    var per = p.m == null ? '' : T('/month', '/شهر');
    return '<article class="plan' + (p.popular ? ' plan--featured' : '') + '">' +
      (p.popular ? '<span class="plan__tag badge badge--gold">' + T('Most popular', 'الأكثر اختياراً') + '</span>' : '') +
      '<div class="plan__name">' + I18N.bi(p.name) + '</div>' +
      '<div class="plan__price"><b>' + price + '</b><span>' + per + '</span></div>' +
      '<p class="plan__desc">' + (p.id === 'free' ? T('For a first project and a real test.', 'لأول مشروع وتجربة حقيقية.') : p.id === 'pro' ? T('For a business that ships every month.', 'لشغل بينزل كل شهر.') : p.id === 'business' ? T('For teams sharing projects and domains.', 'لفريق بيتشارك المشاريع والدومينات.') : T('For a team with a real budget.', 'لفريق بميزانية حقيقية.')) + '</p>' +
      '<ul class="plan__list">' + p.features.map(function (f) { return '<li>' + icon('check') + '<span>' + esc(I18N.bi(f)) + '</span></li>'; }).join('') + '</ul>' +
      '<a class="btn ' + (p.popular ? 'btn--gold' : 'btn--outline') + ' btn--block" href="#/register">' + (p.m == null ? T('Contact sales', 'كلّم المبيعات') : T('Choose ' + I18N.bi(p.name), 'اختر ' + I18N.bi(p.name))) + '</a></article>';
  }

  V.features = function () {
    var groups = [
      { t: ['Build', 'البناء'], items: ['wand', 'code', 'layers', 'layout'] },
      { t: ['Run', 'التشغيل'], items: ['calendar', 'card', 'whatsapp', 'users'] },
      { t: ['Grow', 'النمو'], items: ['sparkles', 'chart', 'globe', 'shield'] }
    ];
    var content = '<section class="sec"><div class="wrap">' + secHead(T('Features', 'المميزات'), T('A builder that produces software, not pictures', 'أداة بتنتج برمجيات مش صور'), T('Every screen you see in the demo is generated from the same plan: pages, schema, APIs, deployment.', 'كل شاشة في الديمو متولدة من نفس الخطة: صفحات وقاعدة بيانات وAPIs ونشر.')) +
      '<div class="feat-grid mt-6">' + FEATURES.map(function (f) { return '<article class="feat"><div class="feat__icon">' + icon(f[0]) + '</div><h3>' + T(f[1], f[2]) + '</h3><p>' + T(f[3], f[4]) + '</p></article>'; }).join('') + '</div>' +
      '</div></section>' +
      '<section class="sec sec--ivory2"><div class="wrap"><div class="grid grid--3">' + groups.map(function (g) {
        return '<div class="card card--pad"><h3 class="h4" style="margin-bottom:14px">' + T(g.t[0], g.t[1]) + '</h3>' +
          '<ul class="col gap-5">' + g.items.map(function (ic) {
            var map = { wand: ['Prompt to plan', 'من الوصف لخطة'], code: ['Editable source', 'كود قابل للتعديل'], layers: ['Component library', 'مكتبة مكونات'], layout: ['Visual editor', 'محرر مرئي'], calendar: ['Booking engine', 'محرك حجوزات'], card: ['Checkout', 'صفحة دفع'], whatsapp: ['WhatsApp API', 'واتساب API'], users: ['Roles and teams', 'أدوار وفرق'], sparkles: ['AI agents', 'وكلاء AI'], chart: ['Usage reports', 'تقارير استخدام'], globe: ['Bilingual RTL', 'ثنائي اللغة RTL'], shield: ['Isolation and audit', 'عزل وتدقيق'] }[ic];
            return '<li class="row gap-4" style="font-size:13.5px"><span style="color:var(--gold-3)">' + icon(ic) + '</span>' + T(map[0], map[1]) + '</li>';
          }).join('') + '</ul></div>';
      }).join('') + '</div></div></section>' +
      '<section class="sec"><div class="wrap"><div class="cta-band"><h2 class="display h2">' + T('See it build something real.', 'شوفه بيبني حاجة حقيقية.') + '</h2><p>' + T('The demo workspace is seeded with three projects. Create one of your own and watch the plan appear.', 'مساحة الديمو فيها تلات مشاريع. اعمل واحد بتاعك وشوف الخطة بتظهر.') + '</p><div class="row gap-4"><a class="btn btn--gold" href="#/login?demo=1">' + T('Open the demo', 'افتح الديمو') + '</a><a class="btn btn--on-dark" href="#/pricing">' + T('See pricing', 'شوف الأسعار') + '</a></div></div></div></section>';
    return shell('/features', content);
  };

  V.howItWorks = function () {
    var deep = [
      ['01', 'The brief', 'الوصف', 'One text box. Buildora asks for the business, the customer, the offer and the outcome. You can paste an existing brief or a WhatsApp message.', 'مربع نص واحد. Buildora بيسأل عن الشغل والعميل والعرض والنتيجة. تقدر تلصق وصف قديم أو رسالة واتساب.', ['Type in Arabic or English', 'Pick a project type', 'Attach a logo or a colour']],
      ['02', 'The plan', 'الخطة', 'Before generating, you see what the AI understood: pages, data models, integrations, and the stack. Nothing is written yet.', 'قبل التوليد، بتشوف الذكاء الاصطناعي فهم إيه: الصفحات، جداول البيانات، التكاملات، والتقنية. لسه مفيش حاجة اتكتبت.', ['Edit any assumption', 'Add or remove pages', 'Approve to continue']],
      ['03', 'The build', 'البناء', 'Agents generate the frontend, the schema, the API routes and the deployment config, then run the checks and report failures.', 'الوكلاء بيولدوا الواجهة وقاعدة البيانات والـAPIs وإعدادات النشر، وبعدين يشغلوا الفحوصات ويبلّغوا بالفشل.', ['Streaming build log', 'Files written to a real tree', 'Errors surfaced, not hidden']],
      ['04', 'The ship', 'النشر', 'Preview, then production. Connect a domain when you are ready. Roll back to any previous deployment in one click.', 'معاينة وبعدين إنتاج. وصّل دومين لما تكون جاهز. ارجع لأي نشر قديم بضغطة.', ['Preview URL on every build', 'Rollback history', 'Custom domains on Pro']]
    ];
    var content = '<section class="sec"><div class="wrap">' + secHead(T('How it works', 'بيشتغل إزاي'), T('From a sentence to a deployed app', 'من جملة لتطبيق منشور'), T('The plan is the contract. You approve it before code is written, and you can change it afterwards.', 'الخطة هي الاتفاق. بتوافق عليها قبل كتابة الكود، وتقدر تغيرها بعد كده.')) +
      '<div class="mt-6" style="display:grid;gap:14px">' + deep.map(function (s) {
        return '<div class="card card--pad" style="display:grid;grid-template-columns:64px minmax(0,1fr);gap:20px;align-items:start">' +
          '<div class="step__n" style="width:52px;height:52px">' + s[0] + '</div>' +
          '<div><h3 class="h4">' + T(s[1], s[2]) + '</h3><p class="muted" style="font-size:13.5px;margin-top:8px;max-width:640px;line-height:1.7">' + T(s[3], s[4]) + '</p>' +
          '<div class="row wrap gap-4 mt-4">' + s[5].map(function (b) { return '<span class="chip">' + icon('check', 13) + b + '</span>'; }).join('') + '</div></div></div>';
      }).join('') + '</div></div></section>' +
      '<section class="sec sec--navy"><div class="wrap"><div class="split-2" style="gap:40px;align-items:center"><div>' + secHead(T('What is simulated', 'إيه اللي محاكاة'), T('The demo is honest about what runs where', 'الديمو صريح في اللي شغال فين'), T('This build runs entirely in your browser. Generation, deployment and payments are simulated and labelled in the interface. Nothing is sent to a server and no money moves.', 'النسخة دي شغالة كلها في المتصفح. التوليد والنشر والمدفوعات محاكاة ومعلّمة في الواجهة. مفيش حاجة بتتبعت لسيرفر ومفيش فلوس بتتحرك.')) + '</div>' +
        '<div class="card card--pad" style="background:rgba(247,240,227,.05);border-color:rgba(247,240,227,.14)"><div class="col gap-5">' +
          [['Real', 'حقيقي', 'Navigation, editor, code editing, schema editing, plan generation, local persistence', 'التنقل والمحرر وتعديل الكود وقاعدة البيانات وتوليد الخطة والحفظ المحلي'],
           ['Simulated', 'محاكاة', 'AI build log, deployments, credit spending, payment provider connections', 'سجل البناء والنشر وصرف الكريديت وربط بوابات الدفع'],
           ['Not included', 'غير موجود', 'Real backend, real AI calls, real payments, real domain registration', 'سيرفر حقيقي، استدعاء AI حقيقي، مدفوعات حقيقية، تسجيل دومين']].map(function (r) {
            return '<div><div class="badge ' + (r[0] === 'Real' ? 'badge--ok' : r[0] === 'Simulated' ? 'badge--warn' : 'badge--danger') + '">' + T(r[0], r[1]) + '</div><p style="font-size:12.5px;color:rgba(247,240,227,.72);margin-top:6px;line-height:1.6">' + T(r[2], r[3]) + '</p></div>';
          }).join('') + '</div></div></div></div></section>';
    return shell('/how-it-works', content);
  };

  V.pricing = function (ctx) {
    var yearly = ctx.query.billing === 'yearly';
    var plans = DATA.PLANS.map(function (p) { return planCard(p, yearly); }).join('');
    var compare = [
      ['Projects', 'المشاريع', ['2', '8', '25', '100', '∞']],
      ['AI credits / month', 'كريديت شهرياً', ['50', '500', '2,000', '6,000', 'Custom']],
      ['Deployments', 'عمليات النشر', ['1', '5', '20', '60', 'Custom']],
      ['Source export', 'تصدير الكود', ['—', '—', '✓', '✓', '✓']],
      ['Custom domains', 'دومينات مخصصة', ['—', '—', '✓', '✓', '✓']],
      ['Team seats', 'مقاعد الفريق', ['1', '1', '3', '15', 'Custom']],
      ['Support', 'الدعم', ['Community', 'Email', 'Priority', 'Priority', 'Named engineer']]
    ];
    var content = '<section class="sec"><div class="wrap">' + secHead(T('Pricing', 'الأسعار'), T('Simple plans, priced in EGP', 'خطط بسيطة بالجنيه'), T('Every plan includes the visual editor, the code editor, the database builder and bilingual output.', 'كل خطة فيها المحرر المرئي ومحرر الكود وقاعدة البيانات والمخرجات بلغتين.'), true) +
      '<div class="center mt-5"><div class="seg"><a class="seg__btn' + (!yearly ? ' is-active' : '') + '" href="#/pricing">' + T('Monthly', 'شهري') + '</a><a class="seg__btn' + (yearly ? ' is-active' : '') + '" href="#/pricing?billing=yearly">' + T('Yearly · 2 months free', 'سنوي · شهرين مجاناً') + '</a></div></div>' +
      '<div class="plans plans--5 mt-6">' + plans + '</div>' +
      '<div class="notice mt-6">' + icon('info') + '<div><strong>' + T('What the demo does with pricing', 'الديمو بيعمل إيه مع الأسعار') + '</strong><br>' + T('Choosing a plan updates your local workspace only. No payment is taken and no card is stored in this build.', 'اختيار خطة بيحدّث مساحتك المحلية بس. مفيش دفع بيتم ومفيش كارت بيتخزن في النسخة دي.') + '</div></div>' +
      '</div></section>' +
      '<section class="sec sec--ivory2"><div class="wrap">' + secHead('', T('Compare plans', 'قارن الخطط')) +
      '<div class="card mt-5"><div class="table-wrap"><table class="table"><thead><tr><th></th>' + DATA.PLANS.map(function (p) { return '<th class="num">' + I18N.bi(p.name) + '</th>'; }).join('') + '</tr></thead><tbody>' +
      compare.map(function (r) {
        return '<tr><td class="strong">' + T(r[0], r[1]) + '</td>' + r[2].map(function (v) { return '<td class="num">' + v + '</td>'; }).join('') + '</tr>';
      }).join('') + '</tbody></table></div></div></div></section>' +
      '<section class="sec"><div class="wrap"><div class="faq">' + DATA.FAQS.slice(2, 6).map(function (f) { return '<details><summary>' + esc(I18N.bi(f.q)) + '</summary><p>' + esc(I18N.bi(f.a)) + '</p></details>'; }).join('') + '</div></div></section>';
    return shell('/pricing', content);
  };
  window.MK = { shell: shell, secHead: secHead, planCard: planCard, tplCard: tplCard, navBar: navBar, footBar: footBar };
})();
