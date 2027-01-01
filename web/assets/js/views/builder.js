/* Buildora AI — AI builder and visual editor. */
(function () {
  var V = window.Views, esc = UI.esc, icon = UI.icon;

  function wsShell(p, active, body, right) {
    var tabs = [['build', 'Build', 'البناء', 'wand'], ['editor', 'Editor', 'المحرر', 'layout'], ['code', 'Code', 'الكود', 'code'], ['database', 'Database', 'قاعدة البيانات', 'database'], ['api', 'API', 'API', 'server']];
    var bar = '<div class="ws-bar"><a class="icon-btn" href="#/app/projects/' + p.id + '" title="' + T('Project overview', 'نظرة المشروع') + '">' + icon('arrowLeft') + '</a>' +
      '<div style="min-width:0"><div class="ws-bar__name truncate">' + esc(p.name) + '</div><div class="ws-bar__sub">' + T(UI.typeMeta(p.type).en, UI.typeMeta(p.type).ar) + ' · ' + esc(p.framework) + '</div></div>' +
      '<div class="ws-tabs">' + tabs.map(function (t) {
        return '<a class="ws-tab' + (active === t[0] ? ' is-active' : '') + '" href="#/app/projects/' + p.id + '/' + t[0] + '">' + icon(t[3]) + T(t[1], t[2]) + '</a>';
      }).join('') + '</div>' +
      '<div class="row gap-3" style="margin-inline-start:auto">' + (right || '') +
        '<a class="btn btn--outline btn--xs" href="#/app/deployments?project=' + p.id + '">' + icon('rocket', 13) + '<span class="hide-sm">' + T('Deploy', 'نشر') + '</span></a></div></div>';
    return AppShell.render({
      active: '/app/projects', flush: true, title: p.name, crumb: T('Builder', 'البناء'),
      content: '<div class="ws">' + bar + body + '</div>'
    });
  }

  function planFor(p) {
    var text = ((p.prompt || '') + ' ' + p.name).toLowerCase();
    var pages = {
      website: ['Home', 'Services', 'About', 'Contact'], store: ['Home', 'Shop', 'Product', 'Cart', 'Checkout', 'Order confirmation'],
      saas: ['Landing', 'Sign in', 'Dashboard', 'Settings', 'Billing'], dashboard: ['Overview', 'Records', 'Reports', 'Settings'],
      booking: ['Home', 'Services', 'Book', 'Confirmation', 'Manage booking'], crm: ['Pipeline', 'Contacts', 'Deals', 'Tasks'],
      erp: ['Inventory', 'Invoices', 'Purchases', 'Reports'], mobile: ['Splash', 'Home', 'Catalog', 'Cart', 'Profile']
    }[p.type] || ['Home'];
    var integ = [];
    [['paymob', 'Paymob'], ['fawry', 'Fawry'], ['stripe', 'Stripe'], ['tabby', 'Tabby'], ['moyasar', 'Moyasar'], ['tap', 'Tap'], ['paypal', 'PayPal'], ['whatsapp', 'WhatsApp']].forEach(function (x) {
      if (text.indexOf(x[0]) > -1) integ.push(x[1]);
    });
    if (!integ.length && (p.type === 'store')) integ.push('Paymob');
    if (!integ.length && p.type === 'booking') integ.push('WhatsApp');
    return {
      pages: pages,
      tables: p.schema.tables.map(function (t) { return t.name + ' (' + t.cols.length + ')'; }),
      integrations: integ,
      stack: p.framework + (p.type === 'mobile' ? ' · Dart' : ' · TypeScript') + ' · PostgreSQL',
      lang: p.lang === 'ar' ? 'Arabic first (RTL)' : 'English first (LTR)',
      files: Object.keys(p.files).length,
      credits: 40 + Math.round(Object.keys(p.files).length * 0.4)
    };
  }

  V.builder = function (ctx) {
    var p = Store.project(ctx.params.id);
    if (!p) return V.notFound();
    var plan = planFor(p);
    var built = p.status === 'ready';

    var chatLog = '<div class="msg"><span class="msg__av">AI</span><div class="msg__body"><div class="msg__meta">' + T('Buildora', 'Buildora') + ' · ' + T('planner', 'المخطط') + '</div>' +
      '<p>' + T('Tell me what this business does and I will plan the pages, the data and the integrations before writing any code.', 'قولي شغل البزنس بيعمل إيه وأنا أخطط الصفحات والبيانات والتكاملات قبل ما أكتب أي كود.') + '</p></div></div>' +
      (p.prompt ? '<div class="msg msg--user"><span class="msg__av">' + UI.initials(Store.state.session.name) + '</span><div class="msg__body"><div class="msg__meta">' + T('You', 'إنت') + '</div><p>' + esc(p.prompt) + '</p></div></div>' : '') +
      (built ? '<div class="msg"><span class="msg__av">AI</span><div class="msg__body"><div class="msg__meta">' + T('Buildora', 'Buildora') + '</div><p>' + T('Build finished. The preview on the right is generated from your blocks and palette. Ask for a change in plain language and I will apply it to the project.', 'البناء خلص. المعاينة على اليمين متولدة من البلوكات والألوان بتاعتك. اطلب تعديل بلغة عادية وأنا أطبقه على المشروع.') + '</p></div></div>' : '');

    var body = '<div class="ws-body ws-body--build">' +
      '<div class="ws-pane chat"><div class="chat__log" data-chatlog>' + chatLog + '</div>' +
        '<div class="chat__compose"><div class="chat__hints">' +
          [['Make the headline shorter', 'قصّر العنوان'], ['Add a pricing section', 'ضيف قسم أسعار'], ['Switch the accent to green', 'غيّر اللون الأخضر'], ['Add an Arabic version', 'ضيف نسخة عربية']].map(function (h) {
            return '<button data-hint="' + esc(h[0]) + '">' + T(h[0], h[1]) + '</button>';
          }).join('') + '</div>' +
          '<textarea class="textarea" data-prompt placeholder="' + T('Describe a change, or paste a fuller brief…', 'اوصف تعديل، أو الصق وصف أطول…') + '">' + (built ? '' : esc(p.prompt || '')) + '</textarea>' +
          '<div class="row between mt-3"><span class="tiny faint">' + T('Enter to send · Shift+Enter for a line', 'Enter للإرسال · Shift+Enter لسطر') + '</span>' +
          '<button class="btn btn--gold btn--sm" data-send>' + T('Send', 'ابعت') + icon('send') + '</button></div></div></div>' +

      '<div class="ws-pane ws-pane--bg" style="padding:0">' +
        '<div class="plan-box"><div class="row between"><h4>' + T('Plan', 'الخطة') + '</h4>' + (built ? '<span class="badge badge--ok">' + T('Approved', 'معتمدة') + '</span>' : '<span class="badge badge--warn">' + T('Awaiting approval', 'بانتظار الموافقة') + '</span>') + '</div>' +
          '<div class="plan-item">' + icon('layout') + '<span><b>' + T('Pages', 'الصفحات') + ':</b> ' + plan.pages.join(' · ') + '</span></div>' +
          '<div class="plan-item">' + icon('database') + '<span><b>' + T('Data', 'البيانات') + ':</b> ' + plan.tables.join(' · ') + '</span></div>' +
          '<div class="plan-item">' + icon('puzzle') + '<span><b>' + T('Integrations', 'التكاملات') + ':</b> ' + (plan.integrations.length ? plan.integrations.join(' · ') : T('none detected', 'مفيش')) + '</span></div>' +
          '<div class="plan-item">' + icon('code') + '<span><b>' + T('Stack', 'التقنية') + ':</b> ' + plan.stack + '</span></div>' +
          '<div class="plan-item">' + icon('globe') + '<span><b>' + T('Language', 'اللغة') + ':</b> ' + plan.lang + '</span></div>' +
          '<div class="row between mt-4"><span class="tiny muted">' + plan.files + ' ' + T('files · ', 'ملف · ') + plan.credits + ' ' + T('credits', 'كريديت') + '</span>' +
          (built ? '<a class="btn btn--outline btn--xs" href="#/app/projects/' + p.id + '/code">' + T('Review files', 'راجع الملفات') + '</a>'
            : '<button class="btn btn--gold btn--xs" data-build>' + T('Approve & build', 'وافق وابني') + '</button>') + '</div></div>' +
        '<div style="padding:14px"><div class="row between mb-3"><h4 style="font-size:11px;letter-spacing:.1em;text-transform:uppercase;color:var(--faint)">' + T('Build log', 'سجل البناء') + '</h4><span class="tiny faint mono" data-logstate>' + (built ? T('complete', 'مكتمل') : T('idle', 'متوقف')) + '</span></div>' +
          '<div class="log" data-log>' + (built ? '<div class="log__line"><span class="log__t">00:00</span><span class="log__tag log__tag--ok">done</span><span>' + T('Build already completed for this project.', 'البناء خلص خلاص للمشروع ده.') + '</span></div>' : '<div class="log__line"><span class="log__t">—</span><span class="log__tag log__tag--dim">idle</span><span>' + T('Approve the plan to start the build.', 'وافق على الخطة عشان البناء يبدأ.') + '</span></div>') + '</div></div></div>' +

      '<div class="ws-pane ws-pane--right prev-wrap"><div class="prev-bar">' +
        '<div class="prev-url">' + icon('lock', 11) + esc(p.slug) + '.buildora.app</div>' +
        '<div class="seg" style="padding:2px"><button class="seg__btn is-active" data-dev="desktop" title="Desktop">' + icon('layout', 13) + '</button><button class="seg__btn" data-dev="tablet" title="Tablet">' + icon('grid', 13) + '</button><button class="seg__btn" data-dev="phone" title="Phone">' + icon('phone', 13) + '</button></div>' +
        '<button class="icon-btn" data-refresh title="' + T('Refresh preview', 'تحديث المعاينة') + '">' + icon('refresh') + '</button></div>' +
        '<div class="prev-stage"><iframe class="prev-frame" data-frame title="' + T('Preview', 'معاينة') + '" sandbox="allow-same-origin"></iframe></div></div></div>';

    var out = { html: wsShell(p, 'build', body), mount: AppShell.mount, title: p.name + ' — ' + T('Builder', 'البناء') };

    out.mount = function (root) {
      AppShell.mount(root);
      var frame = root.querySelector('[data-frame]');
      function paint() { frame.srcdoc = Gen.previewDoc(Store.project(p.id)); }
      paint();

      root.querySelectorAll('[data-dev]').forEach(function (b) {
        b.addEventListener('click', function () {
          root.querySelectorAll('[data-dev]').forEach(function (x) { x.classList.remove('is-active'); });
          b.classList.add('is-active');
          frame.setAttribute('data-device', b.getAttribute('data-dev'));
        });
      });
      root.querySelector('[data-refresh]').addEventListener('click', function () { paint(); UI.toast(T('Preview refreshed', 'المعاينة اتحدثت'), 'ok'); });

      var logEl = root.querySelector('[data-log]');
      var stateEl = root.querySelector('[data-logstate]');
      var logBox = logEl.parentElement;

      function line(tag, text, cls) {
        var d = document.createElement('div');
        d.className = 'log__line is-new';
        d.innerHTML = '<span class="log__t">' + new Date().toTimeString().slice(0, 8) + '</span><span class="log__tag log__tag--' + (cls || 'gen') + '">' + tag + '</span><span></span>';
        d.lastElementChild.textContent = text;
        logEl.appendChild(d);
        logEl.scrollTop = logEl.scrollHeight;
      }

      function runBuild() {
        var proj = Store.project(p.id);
        if (proj.status === 'ready') { UI.toast(T('This project is already built', 'المشروع ده مبني خلاص'), 'err'); return; }
        var btn = root.querySelector('[data-build]');
        if (btn) { btn.disabled = true; btn.innerHTML = '<span class="spin"></span>' + T('Building', 'جاري البناء'); }
        stateEl.textContent = T('running', 'شغال');
        logEl.innerHTML = '';
        var steps = [
          ['plan', 'Reading the brief and locking the plan', 400],
          ['gen', 'Scaffolding ' + plan.pages.length + ' routes', 500],
          ['gen', 'Writing ' + Object.keys(proj.files).length + ' files (TypeScript, CSS, Prisma)', 900],
          ['gen', 'Creating ' + proj.schema.tables.length + ' Prisma models', 600],
          ['gen', plan.integrations.length ? 'Wiring ' + plan.integrations.join(', ') : 'Skipping integrations (none requested)', 600],
          ['gen', 'Applying the palette ' + proj.palette.primary + ' / ' + proj.palette.accent, 400],
          ['warn', 'Type check: 0 errors, 2 warnings (unused imports)', 500],
          ['gen', 'Building production bundle', 700],
          ['ok', 'Build finished in ' + (2.4 + Math.random()).toFixed(1) + 's — ' + plan.credits + ' credits used', 400]
        ];
        var i = 0;
        (function next() {
          if (!document.body.contains(logEl)) return;
          if (i >= steps.length) {
            Store.updateProject(p.id, { status: 'ready', creditsUsed: (proj.creditsUsed || 0) + plan.credits });
            Store.spend(plan.credits, 'Build: ' + proj.name);
            Store.log('build', 'Built ' + proj.name + ' from a prompt', p.id);
            Store.notify('Build finished', proj.name + ' is ready to preview and deploy.', 'deploy', p.id);
            stateEl.textContent = T('complete', 'مكتمل');
            paint();
            App.updateChrome();
            var row = root.querySelector('.plan-box .row.between');
            if (row && row.lastElementChild) row.lastElementChild.innerHTML = '<a class="btn btn--outline btn--xs" href="#/app/projects/' + p.id + '/code">' + T('Review files', 'راجع الملفات') + '</a>';
            UI.toast(T('Build complete — preview updated', 'البناء خلص — المعاينة اتحدثت'), 'ok');
            return;
          }
          var s = steps[i++];
          line(s[0], s[1], s[0]);
          setTimeout(next, s[2]);
        })();
      }

      var buildBtn = root.querySelector('[data-build]');
      if (buildBtn) buildBtn.addEventListener('click', runBuild);

      // chat
      var promptEl = root.querySelector('[data-prompt]');
      var chatLogEl = root.querySelector('[data-chatlog]');
      root.querySelectorAll('[data-hint]').forEach(function (b) {
        b.addEventListener('click', function () { promptEl.value = b.getAttribute('data-hint'); promptEl.focus(); });
      });
      function pushMsg(who, text) {
        var d = document.createElement('div');
        d.className = 'msg' + (who === 'user' ? ' msg--user' : '');
        d.innerHTML = '<span class="msg__av">' + (who === 'user' ? UI.initials(Store.state.session.name) : 'AI') + '</span><div class="msg__body"><div class="msg__meta">' + (who === 'user' ? T('You', 'إنت') : T('Buildora', 'Buildora')) + '</div><p></p></div>';
        d.querySelector('p').textContent = text;
        chatLogEl.appendChild(d);
        chatLogEl.scrollTop = chatLogEl.scrollHeight;
      }
      function reply(text) {
        var proj = Store.project(p.id);
        var t = text.toLowerCase();
        var changed = null;
        if (t.indexOf('short') > -1 || t.indexOf('قص') > -1) {
          var hero = proj.blocks.filter(function (b) { return b.type === 'hero'; })[0];
          if (hero) { Store.updateBlock(p.id, hero.id, { title: proj.name }); changed = T('I shortened the hero headline to the business name.', 'قصّرت عنوان الهيرو لاسم الشغل.'); }
        } else if (t.indexOf('pricing') > -1 || t.indexOf('سعر') > -1) {
          var has = proj.blocks.some(function (b) { return b.type === 'pricing'; });
          if (!has) {
            var bl = proj.blocks.slice();
            bl.splice(bl.length - 1, 0, { id: 'b-pricing-new', type: 'pricing', name: 'Pricing', props: { title: 'Pricing', items: [{ t: 'Basic', p: 'EGP 299', d: 'One site' }, { t: 'Plus', p: 'EGP 599', d: 'Three sites' }, { t: 'Custom', p: 'Talk', d: 'Teams' }] } });
            Store.setBlocks(p.id, bl);
            changed = T('I added a three-tier pricing section before the footer.', 'ضفت قسم أسعار بتلات فئات قبل الفوتر.');
          } else changed = T('There is already a pricing section — I left it in place.', 'في قسم أسعار موجود — سيبته زي ما هو.');
        } else if (t.indexOf('green') > -1 || t.indexOf('أخضر') > -1) {
          Store.updateProject(p.id, { palette: Object.assign({}, proj.palette, { accent: '#2E8B67' }) });
          changed = T('The accent colour is now green (#2E8B67).', 'اللون المميز بقى أخضر (#2E8B67).');
        } else if (t.indexOf('arabic') > -1 || t.indexOf('عرب') > -1) {
          Store.updateProject(p.id, { lang: proj.lang === 'ar' ? 'en' : 'ar' });
          changed = T('I switched the project to ' + (proj.lang === 'ar' ? 'English (LTR)' : 'Arabic (RTL)') + ' and the preview flipped.', 'حوّلت المشروع لـ' + (proj.lang === 'ar' ? 'الإنجليزي (LTR)' : 'العربي (RTL)') + ' والمعاينة اتقلبت.');
        }
        if (changed) {
          Store.spend(10, 'Revision: ' + proj.name);
          Store.log('edit', 'Revised ' + proj.name + ' from chat', p.id);
          paint();
          App.updateChrome();
          return changed + ' ' + T('Applied to the project and the preview. 10 credits used.', 'اتطبق على المشروع والمعاينة. 10 كريديت.');
        }
        return T('In the full product I would generate code for that. In this demo I can change the headline, add a pricing section, switch the accent colour or flip the language. Try one of those.', 'في المنتج الكامل كنت هولّد كود للتعديل ده. في الديمو أقدر أعدّل العنوان أو أضيف قسم أسعار أو أغيّر اللون المميز أو أقلب اللغة. جرّب واحد منهم.');
      }
      function send() {
        var text = promptEl.value.trim();
        if (!text) return;
        pushMsg('user', text);
        promptEl.value = '';
        if (Store.project(p.id).status !== 'ready') {
          setTimeout(function () { pushMsg('ai', T('I saved that to the brief. Approve the plan first so I can build, then ask me for changes.', 'حفظت ده في الوصف. وافق على الخطة الأول عشان أبني، وبعدها اطلب تعديلات.')); }, 420);
          return;
        }
        setTimeout(function () {
          if (!document.body.contains(chatLogEl)) return;
          pushMsg('ai', reply(text));
        }, 520);
      }
      root.querySelector('[data-send]').addEventListener('click', send);
      promptEl.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); }
      });
    };
    return out;
  };

  /* ---------------- visual editor ---------------- */
  var BLOCK_TYPES = [
    ['nav', 'Navigation', 'تنقل', 'layout'], ['hero', 'Hero', 'هيرو', 'type'], ['text', 'Text', 'نص', 'type'],
    ['cards', 'Cards', 'كروت', 'grid'], ['pricing', 'Pricing', 'أسعار', 'tag'], ['quote', 'Testimonial', 'رأي عميل', 'quote'],
    ['faq', 'FAQ', 'أسئلة', 'book'], ['image', 'Image', 'صورة', 'image'], ['footer', 'Footer', 'فوتر', 'layout']
  ];

  function edBlock(b) {
    var x = b.props || {}, p = x.palette || { primary: '#0A1628', accent: '#D4AF5F', bg: '#F7F0E3' };
    var inner = '';
    switch (b.type) {
      case 'nav': inner = '<div class="eb eb--nav"><b>' + esc(x.brand) + '</b><span class="eb-links">' + (x.links || []).map(function (l) { return '<span>' + esc(l) + '</span>'; }).join('') + '</span><span class="eb-btn" style="background:' + p.accent + ';color:' + p.primary + '">' + esc(x.cta) + '</span></div>'; break;
      case 'hero': inner = '<div class="eb eb--hero" style="background:' + p.bg + '"><h2>' + esc(x.title) + '</h2><p>' + esc(x.subtitle) + '</p><span class="eb-btn" style="background:' + p.primary + ';color:' + p.bg + '">' + esc(x.cta) + '</span></div>'; break;
      case 'text': inner = '<div class="eb eb--text"><h3>' + esc(x.title) + '</h3><p>' + esc(x.body) + '</p></div>'; break;
      case 'cards': inner = '<div class="eb"><h3 style="font-size:16px;margin-bottom:12px">' + esc(x.title) + '</h3><div class="eb--cards">' + (x.items || []).map(function (i) { return '<div class="eb-card"><b>' + esc(i.t) + '</b><p>' + esc(i.d) + '</p></div>'; }).join('') + '</div></div>'; break;
      case 'pricing': inner = '<div class="eb"><h3 style="font-size:16px;margin-bottom:12px">' + esc(x.title) + '</h3><div class="eb--pricing">' + (x.items || []).map(function (i) { return '<div class="eb-price"><span>' + esc(i.t) + '</span><b style="color:' + p.primary + '">' + esc(i.p) + '</b><span>' + esc(i.d) + '</span></div>'; }).join('') + '</div></div>'; break;
      case 'quote': inner = '<div class="eb eb--quote"><div class="eb-quote">"' + esc(x.quote) + '"</div><div style="font-size:11px;margin-top:10px;color:#5B6A7E">' + esc(x.author) + '</div></div>'; break;
      case 'faq': inner = '<div class="eb eb--faq"><h3 style="font-size:16px;margin-bottom:8px">' + esc(x.title) + '</h3>' + (x.items || []).map(function (i) { return '<div class="eb-faq-row"><b>' + esc(i.t) + '</b><span style="color:#6B7A90">' + esc(i.d) + '</span></div>'; }).join('') + '</div>'; break;
      case 'image': inner = '<div class="eb eb--image"><div class="eb-img">' + T('Image block · upload in the full product', 'بلوك صورة · الرفع في النسخة الكاملة') + '</div></div>'; break;
      case 'footer': inner = '<div class="eb eb--footer"><span>' + esc(x.text) + '</span><span>' + (x.links || []).map(esc).join(' · ') + '</span></div>'; break;
      default: inner = '';
    }
    return '<div class="blk" data-block="' + b.id + '" draggable="true"><span class="blk__label">' + esc(b.name) + '</span>' +
      '<div class="blk__tools"><button data-up title="' + T('Move up', 'فوق') + '">' + icon('arrowLeft') + '</button><button data-down title="' + T('Move down', 'تحت') + '">' + icon('arrowRight') + '</button><button data-dupblk title="' + T('Duplicate', 'نسخة') + '">' + icon('copy') + '</button><button data-delblk title="' + T('Delete', 'امسح') + '">' + icon('trash') + '</button></div>' + inner + '</div>';
  }

  V.editor = function (ctx) {
    var p = Store.project(ctx.params.id);
    if (!p) return V.notFound();
    var selected = p.blocks[0] ? p.blocks[0].id : null;
    var history = [], future = [];

    var palette = '<div class="ws-pane" style="padding:14px"><h4 class="tiny" style="letter-spacing:.1em;text-transform:uppercase;color:var(--faint);margin-bottom:10px">' + T('Blocks', 'البلوكات') + '</h4>' +
      BLOCK_TYPES.map(function (b) { return '<div class="palette-item" draggable="false" data-add="' + b[0] + '">' + icon(b[3]) + T(b[1], b[2]) + icon('plus', 13) + '</div>'; }).join('') +
      '<div class="divider" style="margin:14px 0"></div><h4 class="tiny" style="letter-spacing:.1em;text-transform:uppercase;color:var(--faint);margin-bottom:10px">' + T('Palette', 'الألوان') + '</h4>' +
      '<div class="swatches">' + ['#0A1628', '#12243D', '#2E8B67', '#B7791F', '#B4453A', '#2F6CA8', '#D4AF5F', '#F7F0E3'].map(function (c) {
        return '<button class="swatch' + (p.palette.accent === c ? ' is-active' : '') + '" style="background:' + c + '" data-accent="' + c + '" title="' + c + '"></button>';
      }).join('') + '</div>' +
      '<p class="tiny muted mt-4">' + T('Accent colour applies to the preview and the generated CSS variables.', 'اللون المميز بيتطبق على المعاينة ومتغيرات CSS المولدة.') + '</p></div>';

    var body = '<div class="ws-body ws-body--3">' + palette +
      '<div class="ws-pane"><div class="row between" style="padding:9px 12px;border-bottom:1px solid var(--border);background:var(--surface)">' +
        '<div class="row gap-2"><button class="icon-btn" data-undo title="' + T('Undo', 'تراجع') + '">' + icon('undo') + '</button><button class="icon-btn" data-redo title="' + T('Redo', 'إعادة') + '">' + icon('redo') + '</button>' +
        '<span class="tiny muted" data-savestate>' + T('Saved', 'محفوظ') + '</span></div>' +
        '<div class="seg" style="padding:2px"><button class="seg__btn is-active" data-eddev="desktop">' + icon('layout', 13) + '</button><button class="seg__btn" data-eddev="tablet">' + icon('grid', 13) + '</button><button class="seg__btn" data-eddev="phone">' + icon('phone', 13) + '</button></div></div>' +
        '<div class="ed-canvas"><div class="ed-page" data-page>' + p.blocks.map(edBlock).join('') + '</div></div></div>' +
      '<div class="ws-pane ws-pane--right" style="padding:0"><div class="inspector" data-inspector></div></div></div>';

    var out = { html: wsShell(p, 'editor', body), mount: AppShell.mount, title: p.name + ' — ' + T('Editor', 'المحرر') };

    out.mount = function (root) {
      AppShell.mount(root);
      var page = root.querySelector('[data-page]');
      var insp = root.querySelector('[data-inspector]');

      function current() { return Store.project(p.id); }
      function findBlock(id) { return current().blocks.filter(function (b) { return b.id === id; })[0]; }

      function repaint() {
        var proj = current();
        page.innerHTML = proj.blocks.map(edBlock).join('');
        bindBlocks();
        renderInspector();
      }
      function snapshot() {
        history.push(JSON.stringify(current().blocks));
        if (history.length > 30) history.shift();
        future = [];
      }
      function markDirty() {
        var st = root.querySelector('[data-savestate]');
        if (st) st.textContent = T('Saved just now', 'اتحفظ الآن');
      }

      function renderInspector() {
        var b = selected ? findBlock(selected) : null;
        if (!b) { insp.innerHTML = '<h4>' + T('Nothing selected', 'مفيش تحديد') + '</h4><p class="tiny muted">' + T('Click a block on the canvas to edit its content.', 'دوس على بلوك في الكانفس عشان تعدّل محتواه.') + '</p>'; return; }
        var x = b.props;
        var fields = '';
        function field(k, label, val, area) {
          return '<div class="field"><label class="label">' + label + '</label>' + (area ? '<textarea class="textarea" data-prop="' + k + '" rows="3">' + esc(val || '') + '</textarea>' : '<input class="input" data-prop="' + k + '" value="' + esc(val || '') + '" />') + '</div>';
        }
        if (b.type === 'nav') fields = field('brand', T('Brand', 'العلامة'), x.brand) + field('cta', T('Button label', 'نص الزر'), x.cta);
        else if (b.type === 'hero') fields = field('title', T('Headline', 'العنوان'), x.title) + field('subtitle', T('Supporting line', 'السطر المساند'), x.subtitle, true) + field('cta', T('Button label', 'نص الزر'), x.cta);
        else if (b.type === 'text') fields = field('title', T('Heading', 'العنوان'), x.title) + field('body', T('Body', 'النص'), x.body, true);
        else if (b.type === 'quote') fields = field('quote', T('Quote', 'الاقتباس'), x.quote, true) + field('author', T('Author', 'الاسم'), x.author);
        else if (b.type === 'footer') fields = field('text', T('Footer text', 'نص الفوتر'), x.text);
        else if (b.type === 'cards' || b.type === 'pricing' || b.type === 'faq') {
          fields = field('title', T('Section title', 'عنوان القسم'), x.title) +
            (x.items || []).map(function (it, i) {
              return '<div class="card card--pad" style="padding:10px;background:var(--bg-2)"><div class="tiny faint mb-2">' + T('Item ', 'عنصر ') + (i + 1) + '</div>' +
                '<input class="input input--sm mb-2" data-item="' + i + '" data-ik="t" value="' + esc(it.t) + '" />' +
                '<input class="input input--sm" data-item="' + i + '" data-ik="d" value="' + esc(it.d) + '" /></div>';
            }).join('');
        } else if (b.type === 'image') fields = '<p class="tiny muted">' + T('Image upload is not included in this build.', 'رفع الصور مش موجود في النسخة دي.') + '</p>';

        insp.innerHTML = '<div class="row between"><h4>' + esc(b.name) + '</h4><span class="badge">' + b.type + '</span></div>' + fields +
          '<div class="row gap-2"><button class="btn btn--soft btn--xs grow" data-insp-up>' + T('Move up', 'فوق') + '</button><button class="btn btn--soft btn--xs grow" data-insp-down>' + T('Move down', 'تحت') + '</button></div>' +
          '<button class="btn btn--danger btn--xs btn--block" data-insp-del>' + T('Delete block', 'امسح البلوك') + '</button>' +
          '<p class="tiny faint">' + T('Changes save automatically to this browser.', 'التعديلات بتتحفظ تلقائياً في المتصفح.') + '</p>';

        insp.querySelectorAll('[data-prop]').forEach(function (i) {
          i.addEventListener('input', function () {
            var props = {}; props[i.getAttribute('data-prop')] = i.value;
            Store.updateBlock(p.id, b.id, props);
            page.innerHTML = current().blocks.map(edBlock).join(''); bindBlocks(); markDirty();
          });
        });
        insp.querySelectorAll('[data-item]').forEach(function (i) {
          i.addEventListener('input', function () {
            var idx = +i.getAttribute('data-item'), key = i.getAttribute('data-ik');
            var items = JSON.parse(JSON.stringify(x.items || []));
            items[idx][key] = i.value;
            Store.updateBlock(p.id, b.id, { items: items });
            page.innerHTML = current().blocks.map(edBlock).join(''); bindBlocks(); markDirty();
          });
        });
        insp.querySelector('[data-insp-up]').addEventListener('click', function () { move(b.id, -1); });
        insp.querySelector('[data-insp-down]').addEventListener('click', function () { move(b.id, 1); });
        insp.querySelector('[data-insp-del]').addEventListener('click', function () { removeBlock(b.id); });
      }

      function move(id, dir) {
        var blocks = current().blocks.slice();
        var i = blocks.findIndex(function (b) { return b.id === id; });
        var j = i + dir;
        if (i < 0 || j < 0 || j >= blocks.length) return;
        snapshot();
        var tmp = blocks[i]; blocks[i] = blocks[j]; blocks[j] = tmp;
        Store.setBlocks(p.id, blocks); repaint(); markDirty();
      }
      function removeBlock(id) {
        snapshot();
        Store.setBlocks(p.id, current().blocks.filter(function (b) { return b.id !== id; }));
        if (selected === id) selected = null;
        repaint(); markDirty();
      }
      function addBlock(type) {
        var meta = BLOCK_TYPES.filter(function (b) { return b[0] === type; })[0];
        var proj = current();
        var defaults = Gen.blocks(proj.type, proj.name, proj.palette).filter(function (b) { return b.type === type; })[0];
        var nb = { id: 'b-' + Math.random().toString(36).slice(2, 7), type: type, name: meta[1], props: defaults ? defaults.props : { title: 'New section' } };
        snapshot();
        var blocks = proj.blocks.slice();
        blocks.splice(Math.max(0, blocks.length - 1), 0, nb);
        Store.setBlocks(p.id, blocks);
        selected = nb.id;
        repaint(); markDirty();
        UI.toast(T('Block added', 'البلوك اتضاف'), 'ok');
      }

      function bindBlocks() {
        page.querySelectorAll('[data-block]').forEach(function (el) {
          el.addEventListener('click', function (e) {
            if (e.target.closest('[data-up],[data-down],[data-delblk],[data-dupblk]')) return;
            selected = el.getAttribute('data-block');
            page.querySelectorAll('.blk').forEach(function (x) { x.classList.remove('is-selected'); });
            el.classList.add('is-selected');
            renderInspector();
          });
          var id = el.getAttribute('data-block');
          var up = el.querySelector('[data-up]'), down = el.querySelector('[data-down]'), del = el.querySelector('[data-delblk]'), dup = el.querySelector('[data-dupblk]');
          if (up) up.addEventListener('click', function (e) { e.stopPropagation(); move(id, -1); });
          if (down) down.addEventListener('click', function (e) { e.stopPropagation(); move(id, 1); });
          if (del) del.addEventListener('click', function (e) { e.stopPropagation(); removeBlock(id); });
          if (dup) dup.addEventListener('click', function (e) {
            e.stopPropagation();
            var b = findBlock(id);
            var copy = JSON.parse(JSON.stringify(b));
            copy.id = 'b-' + Math.random().toString(36).slice(2, 7);
            var blocks = current().blocks.slice();
            blocks.splice(blocks.findIndex(function (x) { return x.id === id; }) + 1, 0, copy);
            snapshot(); Store.setBlocks(p.id, blocks); repaint(); markDirty();
          });
          el.addEventListener('dragstart', function (e) { e.dataTransfer.setData('text/plain', id); el.classList.add('is-dragging'); });
          el.addEventListener('dragend', function () { el.classList.remove('is-dragging'); });
          el.addEventListener('dragover', function (e) { e.preventDefault(); el.classList.add('blk--drop-before'); });
          el.addEventListener('dragleave', function () { el.classList.remove('blk--drop-before'); });
          el.addEventListener('drop', function (e) {
            e.preventDefault();
            el.classList.remove('blk--drop-before');
            var from = e.dataTransfer.getData('text/plain');
            if (!from || from === id) return;
            var blocks = current().blocks.slice();
            var fi = blocks.findIndex(function (x) { return x.id === from; });
            var ti = blocks.findIndex(function (x) { return x.id === id; });
            if (fi < 0 || ti < 0) return;
            snapshot();
            var moved = blocks.splice(fi, 1)[0];
            blocks.splice(ti, 0, moved);
            Store.setBlocks(p.id, blocks); repaint(); markDirty();
          });
        });
      }

      root.querySelectorAll('[data-add]').forEach(function (b) {
        b.addEventListener('click', function () { addBlock(b.getAttribute('data-add')); });
      });
      root.querySelectorAll('[data-accent]').forEach(function (s) {
        s.addEventListener('click', function () {
          var proj = current();
          Store.updateProject(p.id, { palette: Object.assign({}, proj.palette, { accent: s.getAttribute('data-accent') }) });
          root.querySelectorAll('[data-accent]').forEach(function (x) { x.classList.remove('is-active'); });
          s.classList.add('is-active');
          repaint(); markDirty();
          UI.toast(T('Accent updated', 'اللون اتحدث'), 'ok');
        });
      });
      root.querySelectorAll('[data-eddev]').forEach(function (b) {
        b.addEventListener('click', function () {
          root.querySelectorAll('[data-eddev]').forEach(function (x) { x.classList.remove('is-active'); });
          b.classList.add('is-active');
          page.setAttribute('data-device', b.getAttribute('data-eddev'));
        });
      });
      root.querySelector('[data-undo]').addEventListener('click', function () {
        if (!history.length) { UI.toast(T('Nothing to undo', 'مفيش حاجة تتراجع'), 'err'); return; }
        future.push(JSON.stringify(current().blocks));
        Store.setBlocks(p.id, JSON.parse(history.pop()));
        repaint(); markDirty();
      });
      root.querySelector('[data-redo]').addEventListener('click', function () {
        if (!future.length) { UI.toast(T('Nothing to redo', 'مفيش حاجة تتكرر'), 'err'); return; }
        history.push(JSON.stringify(current().blocks));
        Store.setBlocks(p.id, JSON.parse(future.pop()));
        repaint(); markDirty();
      });

      repaint();
      if (selected) {
        var el = page.querySelector('[data-block="' + selected + '"]');
        if (el) el.classList.add('is-selected');
      }
    };
    return out;
  };
  window.WS = wsShell;
})();
