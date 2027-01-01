/* Buildora AI — blog, legal, auth, not found. */
(function () {
  var V = window.Views, esc = UI.esc, icon = UI.icon;

  V.blog = function () {
    var posts = DATA.POSTS.map(function (p) {
      return '<a class="post-card card card--pad" href="#/blog/' + p.id + '" style="text-decoration:none">' +
        '<div class="post-cover"><span>' + esc(I18N.bi(p.tag)) + '</span></div>' +
        '<div class="row gap-3 tiny muted"><span>' + I18N.date(p.date) + '</span><span>·</span><span>' + p.minutes + ' ' + T('min read', 'دقيقة قراءة') + '</span></div>' +
        '<h3 class="h4">' + esc(I18N.bi(p.title)) + '</h3>' +
        '<p class="small muted" style="line-height:1.65">' + esc(I18N.bi(p.excerpt)) + '</p>' +
        '<span class="row gap-2 small strong" style="color:var(--gold-3);margin-top:4px">' + T('Read', 'اقرا') + icon('arrowRight', 14) + '</span></a>';
    }).join('');
    var content = '<section class="sec"><div class="wrap">' + MK.secHead(T('Blog', 'المدونة'), T('Notes on building software for small businesses', 'ملاحظات عن بناء برمجيات للشغل الصغير'), T('Payments, RTL, briefs and the unglamorous parts of shipping.', 'مدفوعات وRTL ووصف المشاريع والتفاصيل اللي محدش بيحكي عنها.')) +
      '<div class="grid grid--3 mt-6">' + posts + '</div></div></section>';
    return MK.shell('/blog', content);
  };

  V.blogPost = function (ctx) {
    var p = DATA.POSTS.filter(function (x) { return x.id === ctx.params.id; })[0];
    if (!p) return V.notFound();
    var body = (p.body[I18N.lang] || p.body.en).map(function (para) { return '<p>' + esc(para) + '</p>'; }).join('');
    var others = DATA.POSTS.filter(function (x) { return x.id !== p.id; }).slice(0, 2).map(function (o) {
      return '<a class="card card--pad card--hover" href="#/blog/' + o.id + '"><div class="tiny muted">' + I18N.date(o.date) + '</div><h4 class="h4" style="margin-top:6px">' + esc(I18N.bi(o.title)) + '</h4></a>';
    }).join('');
    var content = '<section class="sec"><div class="wrap"><div class="article">' +
      '<a class="row gap-2 small muted" href="#/blog" style="margin-bottom:18px">' + icon('arrowLeft', 14) + T('All posts', 'كل المقالات') + '</a>' +
      '<div class="row gap-3 tiny muted"><span class="badge badge--gold">' + esc(I18N.bi(p.tag)) + '</span><span>' + I18N.date(p.date) + '</span><span>·</span><span>' + p.minutes + ' ' + T('min read', 'دقيقة قراءة') + '</span></div>' +
      '<h1 class="display" style="margin-top:12px">' + esc(I18N.bi(p.title)) + '</h1>' +
      '<p class="lede" style="margin-top:12px">' + esc(I18N.bi(p.excerpt)) + '</p>' +
      '<div class="divider" style="margin:22px 0"></div>' + body +
      '<div class="divider" style="margin:30px 0 22px"></div>' +
      '<h3 class="h4">' + T('Keep reading', 'اقرا كمان') + '</h3><div class="grid grid--2 mt-4">' + others + '</div>' +
      '</div></div></section>';
    var out = MK.shell('/blog', content);
    out.title = I18N.bi(p.title) + ' — Buildora AI';
    return out;
  };

  var LEGAL = {
    privacy: {
      title: ['Privacy policy', 'سياسة الخصوصية'],
      intro: ['Last updated 1 January 2027. This policy describes how Buildora AI handles data in the hosted product.', 'آخر تحديث 1 يناير 2027. السياسة دي بتوضح إزاي Buildora AI بتتعامل مع البيانات في المنتج المستضاف.'],
      sections: [
        ['What we collect', 'بنجمع إيه', ['Account details (name, email, workspace name), the prompts you write, the projects and files you generate, and usage records such as credit consumption and deployment history.', 'Payment details are processed by our payment provider. We store the last four digits and the provider reference, never the full card number.', 'بيانات الحساب (الاسم والإيميل واسم المساحة)، والأوصاف اللي بتكتبها، والمشاريع والملفات اللي بتتولد، وسجلات الاستخدام زي استهلاك الكريديت وتاريخ النشر.', 'بيانات الدفع بتتعالج عند مزود الدفع. بنخزن آخر أربع أرقام ومرجع العملية، ومش بنخزن رقم الكارت كامل.']],
        ['Why we collect it', 'بنجمعها ليه', ['To run your account, generate projects, bill correctly, prevent abuse and answer support requests. We do not sell personal data or use your prompts to train third-party models without written permission.', 'لتشغيل حسابك وتوليد المشاريع والفوترة الصحيحة ومنع الإساءة والرد على الدعم. مش بنبيع البيانات الشخصية ولا بنستخدم أوصافك لتدريب موديلات خارجية بدون إذن مكتوب.']],
        ['Who can see it', 'مين يقدر يشوفها', ['You, the members of your workspace, and the platform staff who need access to resolve a support case. Access is logged. Payment providers and hosting providers process data on our behalf under contract.', 'إنت وأعضاء مساحتك وفريق المنصة اللي محتاج وصول لحل مشكلة دعم. الوصول بيتسجل. مزودو الدفع والاستضافة بيعالجوا البيانات بالنيابة عننا بعقد.']],
        ['How long we keep it', 'بنحفظها قد إيه', ['Project data stays while your account is open. Deleting a project removes it from active storage immediately and from backups within 30 days. Billing records are kept for the period required by Egyptian tax law.', 'بيانات المشروع بتفضل طول ما حسابك مفتوح. مسح المشروع بيشيله من التخزين النشط فوراً ومن النسخ الاحتياطية خلال 30 يوم. سجلات الفواتير بتتحفظ للمدة اللي يطلبها قانون الضرايب المصري.']],
        ['Your rights', 'حقوقك', ['You can export every project as source code, correct your account details, or ask us to delete your account by writing to privacy@buildora.ai. We answer within 30 days.', 'تقدر تصدّر كل مشروع ككود، وتصحح بيانات حسابك، أو تطلب مسح حسابك بمراسلة privacy@buildora.ai. بنرد خلال 30 يوم.']]
      ]
    },
    terms: {
      title: ['Terms of service', 'شروط الخدمة'],
      intro: ['These terms govern your use of Buildora AI. By creating an account you accept them.', 'الشروط دي بتنظم استخدامك لـBuildora AI. بإنشاء حساب إنت بتقبلها.'],
      sections: [
        ['Your account', 'حسابك', ['You are responsible for activity under your account and for keeping your credentials safe. One account per person; team seats are named users, not shared logins.', 'إنت مسؤول عن النشاط تحت حسابك وعن حماية بيانات الدخول. حساب واحد لكل شخص؛ مقاعد الفريق لمستخدمين محددين مش تسجيل مشترك.']],
        ['What you generate', 'اللي بتولده', ['You own the code, content and data of the projects you generate, subject to the licenses of any third-party assets you add. You are responsible for ensuring your project does not infringe someone else\'s rights.', 'إنت مالك الكود والمحتوى والبيانات في المشاريع اللي بتولدها، مع مراعاة تراخيص أي أصول خارجية تضيفها. إنت مسؤول إن مشروعك مش بيتعدّى على حقوق حد.']],
        ['Acceptable use', 'الاستخدام المقبول', ['No illegal content, no phishing, no malware, no attempts to reach other customers\' projects or platform secrets, and no automated abuse of the generation system. We may suspend an account that breaks these rules.', 'ممنوع محتوى غير قانوني أو تصيّد أو برمجيات ضارة أو محاولات الوصول لمشاريع عملاء تانيين أو أسرار المنصة أو إساءة آلية لنظام التوليد. ممكن نوقف حساب بيخالف القواعد دي.']],
        ['Billing', 'الفوترة', ['Plans renew monthly or yearly until cancelled. Credits reset each period and do not roll over. Refunds are handled case by case within 14 days of a charge.', 'الخطط بتتجدد شهرياً أو سنوياً لحد الإلغاء. الكريديت بيتجدد كل فترة ومش بيتنقل. المبالغ المستردة بتتعامل حالة بحالة خلال 14 يوم من الخصم.']],
        ['Availability and liability', 'التوفر والمسؤولية', ['We aim for 99.9% monthly availability but do not guarantee uninterrupted service. Our liability is limited to the amount you paid in the previous three months. This is a product under active development; back up anything you cannot lose.', 'بنستهدف توفر 99.9% شهرياً لكن مش بنضمن خدمة بدون انقطاع. مسؤوليتنا محدودة بالمبلغ المدفوع في آخر تلات شهور. ده منتج تحت التطوير؛ خد نسخة احتياطية من أي حاجة مش قادر تخسرها.']]
      ]
    }
  };

  function legalView(key) {
    return function () {
      var L = LEGAL[key];
      var content = '<section class="sec"><div class="wrap"><div class="doc">' +
        '<div class="eyebrow">' + T('Legal', 'قانوني') + '</div>' +
        '<h1 class="display h2" style="margin-top:10px">' + T(L.title[0], L.title[1]) + '</h1>' +
        '<p class="lede" style="margin-top:12px">' + T(L.intro[0], L.intro[1]) + '</p>' +
        '<div class="notice notice--info" style="margin-top:22px">' + icon('info') + '<div>' + T('This is a product template written for the demo, not legal advice. Have a lawyer review it before you publish a real service.', 'دي صيغة مكتوبة للديمو ومش استشارة قانونية. خلّي محامي يراجعها قبل ما تنشر خدمة حقيقية.') + '</div></div>' +
        L.sections.map(function (s) {
          var half = Math.ceil(s[2].length / 2);
          var paras = I18N.lang === 'ar' ? s[2].slice(half) : s[2].slice(0, half);
          return '<h2>' + T(s[0], s[1]) + '</h2>' + paras.map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('');
        }).join('') +
        '</div></div></section>';
      return MK.shell('', content);
    };
  }
  V.privacy = legalView('privacy');
  V.terms = legalView('terms');

  function authAside() {
    return '<aside class="auth__aside">' +
      '<a class="brand" href="#/"><span class="brand__mark">' + UI.logoMark() + '</span><span class="brand__name">Buildora <b>AI</b></span></a>' +
      '<div><h2 class="display">' + T('Describe the business. Ship the software.', 'اوصف الشغل. وانشر البرنامج.') + '</h2>' +
        '<p>' + T('Pages, database, payments and WhatsApp follow-up, generated from one plan you approve first.', 'صفحات وقاعدة بيانات ومدفوعات ومتابعة واتساب، من خطة واحدة توافق عليها الأول.') + '</p>' +
        '<ul class="auth__points">' +
          [['50 free credits on signup', '50 كريديت مجاناً عند التسجيل'], ['Arabic and English, RTL included', 'عربي وإنجليزي مع RTL'], ['Source code you can export', 'كود تقدر تصدّره'], ['No card required', 'بدون كارت']].map(function (p) {
            return '<li>' + icon('checkCircle') + T(p[0], p[1]) + '</li>';
          }).join('') +
        '</ul></div>' +
      '<p class="tiny" style="color:rgba(247,240,227,.45)">© ' + new Date().getFullYear() + ' Buildora AI · ' + T('Demo build', 'نسخة ديمو') + '</p></aside>';
  }

  V.login = function (ctx) {
    var demo = ctx.query.demo === '1';
    var next = ctx.query.next || '/app/overview';
    var html = '<div class="auth">' + authAside() + '<div class="auth__main"><div class="auth__form">' +
      '<div class="row between"><h1>' + T('Welcome back', 'أهلاً برجوعك') + '</h1><button class="icon-btn" data-lang-toggle><span data-lang-label style="font-size:13px;font-weight:600">ع</span></button></div>' +
      '<p class="lede">' + T('Sign in to your workspace.', 'سجّل دخول على مساحتك.') + '</p>' +
      (demo ? '<div class="notice" style="margin-top:18px">' + icon('sparkles') + '<div>' + T('This is a demo build. Use any email and password, or press the demo button below.', 'دي نسخة ديمو. استخدم أي إيميل وأي باسورد، أو دوس زر الديمو تحت.') + '</div></div>' : '') +
      '<form data-login novalidate>' +
        '<div class="field"><label class="label" for="l-email">' + T('Email', 'الإيميل') + '</label><input class="input" id="l-email" name="email" type="email" autocomplete="email" placeholder="you@company.com" /><span class="err-msg">' + T('Enter a valid email', 'اكتب إيميل صحيح') + '</span></div>' +
        '<div class="field"><label class="label" for="l-pass">' + T('Password', 'الباسورد') + '</label><input class="input" id="l-pass" name="password" type="password" autocomplete="current-password" placeholder="••••••••" /><span class="err-msg">' + T('Password is required', 'الباسورد مطلوب') + '</span></div>' +
        '<div class="row between"><label class="check"><input type="checkbox" checked /> <span>' + T('Keep me signed in', 'خلّيني مسجل') + '</span></label><a class="small" href="#/contact" style="color:var(--muted)">' + T('Forgot password?', 'نسيت الباسورد؟') + '</a></div>' +
        '<button class="btn btn--gold btn--block" type="submit">' + T('Sign in', 'دخول') + '</button>' +
      '</form>' +
      '<div class="auth__demo"><div class="row between gap-4 wrap"><span>' + T('Just looking around?', 'بتتفرج بس؟') + '</span><button class="btn btn--soft btn--sm" data-demo>' + T('Open demo workspace', 'افتح مساحة الديمو') + '</button></div>' +
        '<div class="row between gap-4 wrap" style="margin-top:8px"><span>' + T('Platform staff?', 'من فريق المنصة؟') + '</span><button class="btn btn--ghost btn--xs" data-admin>' + T('Sign in as super admin', 'دخول كأدمن') + '</button></div></div>' +
      '<div class="auth__switch">' + T('No account yet?', 'لسه مفيش حساب؟') + ' <a href="#/register">' + T('Create one free', 'اعمل حساب مجاني') + '</a></div>' +
      '<div class="auth__switch" style="margin-top:8px"><a href="#/" style="color:var(--muted);border:0">' + T('← Back to the site', '→ رجوع للموقع') + '</a></div>' +
      '</div></div></div>';

    return {
      html: html, title: T('Sign in', 'دخول') + ' — Buildora AI',
      mount: function (root) {
        var f = root.querySelector('[data-login]');
        f.addEventListener('submit', function (e) {
          e.preventDefault();
          var email = f.email.value.trim(), pass = f.password.value;
          var okEmail = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
          f.email.closest('.field').classList.toggle('has-error', !okEmail);
          f.password.closest('.field').classList.toggle('has-error', pass.length < 4);
          if (!okEmail || pass.length < 4) { UI.toast(T('Check your email and password', 'راجع الإيميل والباسورد'), 'err'); return; }
          Store.login(email, null, email.indexOf('admin@') === 0);
          UI.toast(T('Signed in', 'تم الدخول'), 'ok');
          Router.go(email.indexOf('admin@') === 0 ? '/admin' : next);
        });
        root.querySelector('[data-demo]').addEventListener('click', function () {
          Store.login('demo@buildora.ai', 'Demo User', false);
          UI.toast(T('Demo workspace opened', 'مساحة الديمو اتفتحت'), 'ok');
          Router.go('/app/overview');
        });
        root.querySelector('[data-admin]').addEventListener('click', function () {
          Store.login('admin@buildora.ai', 'Platform Admin', true);
          Router.go('/admin');
        });
      }
    };
  };

  V.register = function () {
    var html = '<div class="auth">' + authAside() + '<div class="auth__main"><div class="auth__form">' +
      '<div class="row between"><h1>' + T('Create your account', 'اعمل حسابك') + '</h1><button class="icon-btn" data-lang-toggle><span data-lang-label style="font-size:13px;font-weight:600">ع</span></button></div>' +
      '<p class="lede">' + T('Free plan, 50 credits, no card.', 'خطة مجانية، 50 كريديت، بدون كارت.') + '</p>' +
      '<form data-register novalidate>' +
        '<div class="field"><label class="label" for="r-name">' + T('Full name', 'الاسم الكامل') + '</label><input class="input" id="r-name" name="name" autocomplete="name" /><span class="err-msg">' + T('Enter your name', 'اكتب اسمك') + '</span></div>' +
        '<div class="field"><label class="label" for="r-email">' + T('Work email', 'إيميل الشغل') + '</label><input class="input" id="r-email" name="email" type="email" autocomplete="email" /><span class="err-msg">' + T('Enter a valid email', 'اكتب إيميل صحيح') + '</span></div>' +
        '<div class="field"><label class="label" for="r-ws">' + T('Workspace name', 'اسم المساحة') + '</label><input class="input" id="r-ws" name="workspace" placeholder="' + T('Ragab Studio', 'استوديو رجب') + '" /></div>' +
        '<div class="field"><label class="label" for="r-pass">' + T('Password', 'الباسورد') + '</label><input class="input" id="r-pass" name="password" type="password" autocomplete="new-password" /><span class="hint">' + T('At least 8 characters', '8 حروف على الأقل') + '</span><span class="err-msg">' + T('Password must be at least 8 characters', 'الباسورد 8 حروف على الأقل') + '</span></div>' +
        '<label class="check"><input type="checkbox" name="terms" /> <span>' + T('I agree to the terms and the privacy policy.', 'أوافق على الشروط وسياسة الخصوصية.') + '</span></label>' +
        '<button class="btn btn--gold btn--block" type="submit">' + T('Create account', 'اعمل الحساب') + '</button>' +
      '</form>' +
      '<div class="auth__switch">' + T('Already have an account?', 'عندك حساب؟') + ' <a href="#/login">' + T('Sign in', 'دخول') + '</a></div>' +
      '</div></div></div>';
    return {
      html: html, title: T('Create account', 'حساب جديد') + ' — Buildora AI',
      mount: function (root) {
        var f = root.querySelector('[data-register]');
        f.addEventListener('submit', function (e) {
          e.preventDefault();
          var name = f.name.value.trim(), email = f.email.value.trim(), pass = f.password.value, ws = f.workspace.value.trim();
          var okName = name.length > 1, okEmail = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email), okPass = pass.length >= 8, okTerms = f.terms.checked;
          f.name.closest('.field').classList.toggle('has-error', !okName);
          f.email.closest('.field').classList.toggle('has-error', !okEmail);
          f.password.closest('.field').classList.toggle('has-error', !okPass);
          if (!okName || !okEmail || !okPass) { UI.toast(T('Check the highlighted fields', 'راجع الحقول المعلّمة'), 'err'); return; }
          if (!okTerms) { UI.toast(T('Accept the terms to continue', 'اقبل الشروط عشان تكمل'), 'err'); return; }
          Store.register(name, email);
          Store.updateSettings({ name: name, email: email, workspace: ws || (name + ' Studio') });
          UI.toast(T('Account created — 50 credits added', 'الحساب اتعمل — 50 كريديت اتضافوا'), 'ok');
          Router.go('/app/overview?welcome=1');
        });
      }
    };
  };

  V.notFound = function () {
    return {
      html: '<div class="mk"><main class="sec"><div class="wrap center" style="max-width:520px"><div class="eyebrow">404</div>' +
        '<h1 class="display h2" style="margin-top:12px">' + T('This page does not exist', 'الصفحة دي مش موجودة') + '</h1>' +
        '<p class="lede" style="margin-top:12px">' + T('The link may be old, or the project may have been deleted.', 'الرابط ممكن يكون قديم أو المشروع اتمسح.') + '</p>' +
        '<div class="row gap-4 mt-6" style="justify-content:center"><a class="btn btn--gold" href="#/">' + T('Back home', 'الرئيسية') + '</a><a class="btn btn--outline" href="#/app/overview">' + T('Open workspace', 'افتح المساحة') + '</a></div>' +
        '</div></main></div>', title: '404 — Buildora AI'
    };
  };
})();
