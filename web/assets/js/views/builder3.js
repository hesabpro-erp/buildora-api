/* Buildora AI — API explorer and deployments. */
(function () {
  var V = window.Views, esc = UI.esc, icon = UI.icon;

  function sampleValue(c, i) {
    var n = c.n.toLowerCase();
    if (c.pk) return 'cuid_' + (1000 + i);
    if (/email/.test(n)) return 'user' + (i + 1) + '@example.com';
    if (/name|title/.test(n)) return ['Nour El-Sayed', 'Omar Haddad', 'Linen shirt', 'Cleaning service', 'Mariam Fathy'][i % 5];
    if (/price|total|amount|cost|value|vat/.test(n)) return [890, 1240, 499, 2150][i % 4];
    if (/qty|stock|count|minutes|credits/.test(n)) return [1, 4, 12, 45][i % 4];
    if (/status|stage|role|plan/.test(n)) return ['active', 'pro', 'new', 'paid'][i % 4];
    if (/date|at$|At$/.test(n)) return new Date(Date.now() - i * 86400000).toISOString();
    if (/bool|published|taken/.test(n)) return i % 2 === 0;
    if (/slug|sku|number/.test(n)) return 'ref-' + (100 + i);
    if (/url|image/.test(n)) return 'https://cdn.buildora.app/' + (i + 1) + '.jpg';
    return 'value_' + (i + 1);
  }

  function sampleRows(table, count) {
    var rows = [];
    for (var i = 0; i < count; i++) {
      var o = {};
      table.cols.forEach(function (c) { o[c.n] = sampleValue(c, i); });
      rows.push(o);
    }
    return rows;
  }

  V.api = function (ctx) {
    var p = Store.project(ctx.params.id);
    if (!p) return V.notFound();
    var eps = Gen.endpoints(p.schema);
    var sel = ctx.query.ep ? eps.filter(function (e) { return (e.m + ' ' + e.p) === ctx.query.ep; })[0] : eps[0];
    if (!sel) sel = eps[0];

    var list = eps.map(function (e) {
      var active = e === sel;
      return '<div class="api-item' + (active ? ' is-active' : '') + '" data-ep="' + esc(e.m + ' ' + e.p) + '"><span class="verb verb--' + e.m.toLowerCase() + '">' + e.m + '</span><span class="path">' + esc(e.p) + '</span></div>';
    }).join('');

    var body = '<div class="ws-body" style="grid-template-columns:minmax(0,1fr)"><div class="api-grid" style="border:0">' +
      '<div class="api-list"><div class="row between" style="padding:8px 12px;border-bottom:1px solid var(--border)"><span class="tiny faint">' + eps.length + ' ' + T('endpoints', 'endpoint') + '</span><span class="badge badge--warn">' + T('Simulated', 'محاكاة') + '</span></div>' + list + '</div>' +
      '<div class="api-main" style="padding:18px">' +
        '<div class="row between wrap gap-4"><div class="row gap-3" style="min-width:0"><span class="verb verb--' + sel.m.toLowerCase() + '" style="font-family:var(--font-mono);font-size:11px;font-weight:700;padding:4px 8px;border-radius:5px">' + sel.m + '</span>' +
          '<span class="mono" style="font-size:13px;overflow-wrap:anywhere">/api' + esc(sel.p) + '</span></div>' +
          '<button class="btn btn--gold btn--sm" data-send-req>' + icon('send') + T('Send request', 'ابعت الطلب') + '</button></div>' +
        '<p class="small muted mt-3">' + esc(sel.d) + ' · ' + T('auth required', 'محتاج تسجيل') + '</p>' +
        '<div class="row gap-4 mt-5"><div class="seg"><button class="seg__btn is-active" data-apitab="body">' + T('Body', 'الطلب') + '</button><button class="seg__btn" data-apitab="headers">Headers</button></div>' +
          '<span class="tiny faint">' + T('Base URL', 'الرابط الأساسي') + ': https://' + esc(p.slug) + '.buildora.app</span></div>' +
        '<div data-pane="body"><textarea class="textarea input--mono mt-4" data-reqbody rows="6" spellcheck="false" style="min-height:130px">' + (sel.m === 'GET' || sel.m === 'DELETE' ? '' : esc(JSON.stringify(sel.table ? sampleRows(p.schema.tables.filter(function (t) { return t.name === sel.table; })[0] || p.schema.tables[0], 1)[0] : { email: 'user@example.com', password: '••••••••' }, null, 2))) + '</textarea>' +
          (sel.m === 'GET' || sel.m === 'DELETE' ? '<p class="tiny muted mt-2">' + T('No body for ' + sel.m + ' requests. Query parameters are optional.', 'مفيش body لطلبات ' + sel.m + '. الباراميترز اختيارية.') + '</p>' : '') + '</div>' +
        '<div data-pane="headers" style="display:none"><div class="api-resp mt-4">{ "Authorization": "Bearer bk_live_••••••••", "Content-Type": "application/json" }</div></div>' +
        '<div class="row between mt-5 mb-3"><h4 style="font-size:11px;letter-spacing:.1em;text-transform:uppercase;color:var(--faint)">' + T('Response', 'الاستجابة') + '</h4><span class="tiny mono" data-respmeta>' + T('not sent yet', 'لسه مبعوتش') + '</span></div>' +
        '<div class="api-resp" data-resp style="min-height:180px">' + T('// Press “Send request” to see a simulated response. No server is called.', '// دوس "ابعت الطلب" عشان تشوف استجابة محاكاة. مفيش سيرفر بيتنادى.') + '</div>' +
        '<div class="notice mt-4">' + icon('info') + '<div>' + T('This explorer is generated from your schema. Responses are produced in the browser from the same tables, so the shape is real and the data is not.', 'المستكشف ده متولد من الاسكيما بتاعتك. الاستجابات بتتولد في المتصفح من نفس الجداول، فالشكل حقيقي والبيانات مش حقيقية.') + '</div></div>' +
      '</div></div></div>';

    var out = { html: WS(p, 'api', body), mount: AppShell.mount, title: p.name + ' — API' };
    out.mount = function (root) {
      AppShell.mount(root);
      root.querySelectorAll('[data-ep]').forEach(function (n) {
        n.addEventListener('click', function () { Router.go('/app/projects/' + p.id + '/api?ep=' + encodeURIComponent(n.getAttribute('data-ep'))); });
      });
      root.querySelectorAll('[data-apitab]').forEach(function (b) {
        b.addEventListener('click', function () {
          root.querySelectorAll('[data-apitab]').forEach(function (x) { x.classList.remove('is-active'); });
          b.classList.add('is-active');
          root.querySelectorAll('[data-pane]').forEach(function (pn) { pn.style.display = pn.getAttribute('data-pane') === b.getAttribute('data-apitab') ? '' : 'none'; });
        });
      });
      root.querySelector('[data-send-req]').addEventListener('click', function () {
        var resp = root.querySelector('[data-resp]');
        var meta = root.querySelector('[data-respmeta]');
        var bodyEl = root.querySelector('[data-reqbody]');
        if (bodyEl && bodyEl.value.trim() && (sel.m === 'POST' || sel.m === 'PATCH')) {
          try { JSON.parse(bodyEl.value); } catch (e) {
            meta.textContent = '422 · 4ms';
            resp.textContent = JSON.stringify({ error: 'invalid_json', message: 'The request body is not valid JSON.' }, null, 2);
            UI.toast(T('Request body is not valid JSON', 'الـbody مش JSON صحيح'), 'err');
            return;
          }
        }
        meta.textContent = T('sending…', 'بيتبعت…');
        resp.textContent = '…';
        setTimeout(function () {
          if (!document.body.contains(resp)) return;
          var table = sel.table ? p.schema.tables.filter(function (t) { return t.name === sel.table; })[0] : null;
          var payload;
          if (sel.p.indexOf('/auth/') === 0) payload = { token: 'bk_live_demo_' + Math.random().toString(36).slice(2, 12), user: { id: 'cuid_1000', email: 'user@example.com', role: 'owner' } };
          else if (!table) payload = { ok: true };
          else if (sel.m === 'GET' && sel.p.indexOf(':id') === -1) payload = { data: sampleRows(table, 3), meta: { page: 1, perPage: 20, total: 148 } };
          else if (sel.m === 'GET') payload = sampleRows(table, 1)[0];
          else if (sel.m === 'POST') payload = Object.assign({ id: 'cuid_' + Math.floor(Math.random() * 9000 + 1000) }, sampleRows(table, 1)[0]);
          else if (sel.m === 'PATCH') payload = Object.assign(sampleRows(table, 1)[0], { updatedAt: new Date().toISOString() });
          else payload = { deleted: true, id: 'cuid_' + Math.floor(Math.random() * 9000 + 1000) };
          var code = sel.m === 'POST' ? 201 : sel.m === 'DELETE' ? 204 : 200;
          var ms = 38 + Math.floor(Math.random() * 120);
          meta.textContent = code + ' · ' + ms + 'ms · ' + T('simulated', 'محاكاة');
          resp.textContent = code === 204 ? '' : JSON.stringify(payload, null, 2);
        }, 420);
      });
    };
    return out;
  };

  /* ---------------- deployments ---------------- */
  V.deployments = function (ctx) {
    var projectFilter = ctx.query.project || 'all';
    var envFilter = ctx.query.env || 'all';
    var list = Store.deployments().filter(function (d) {
      return (projectFilter === 'all' || d.projectId === projectFilter) && (envFilter === 'all' || d.env === envFilter);
    });
    var rows = list.map(function (d) {
      var p = Store.project(d.projectId);
      return '<div class="dep-row"><span class="dep-dot dep-dot--' + (d.status === 'ready' ? 'ok' : d.status === 'building' ? 'run' : d.status === 'failed' ? 'fail' : '') + '"></span>' +
        '<div style="min-width:0"><b style="font-size:13px">' + esc(p ? p.name : T('Deleted project', 'مشروع متمسوح')) + '</b><div class="dep-url truncate">' + esc(d.url) + '</div></div>' +
        '<span class="dep-hide"><span class="badge ' + (d.env === 'production' ? 'badge--navy' : '') + '">' + (d.env === 'production' ? T('Production', 'إنتاج') : T('Preview', 'معاينة')) + '</span></span>' +
        '<span class="dep-hide tiny muted mono">' + esc(d.commit) + '</span>' +
        '<span>' + UI.statusBadge(d.status) + '</span>' +
        '<div class="row gap-2"><button class="icon-btn" data-log="' + d.id + '" title="' + T('Build log', 'سجل البناء') + '">' + icon('terminal') + '</button>' +
        '<button class="icon-btn" data-copyurl="' + d.id + '" title="' + T('Copy URL', 'انسخ الرابط') + '">' + icon('copy') + '</button>' +
        '<button class="icon-btn" data-rollback="' + d.id + '" title="' + T('Roll back to this build', 'ارجع للبناء ده') + '">' + icon('undo') + '</button></div></div>';
    }).join('');

    var content = '<div class="page-head"><div><h1>' + T('Deployments', 'النشر') + '</h1><p>' + T('Every build you published, with its log and the commit it is serving.', 'كل بناء نشرته، بسجله والـcommit اللي بيخدمه.') + '</p></div>' +
      '<div class="page-head__actions"><button class="btn btn--gold btn--sm" data-new-deploy>' + icon('rocket') + T('New deployment', 'نشر جديد') + '</button></div></div>' +
      '<div class="row wrap gap-3 mb-4 between">' +
        '<div class="row wrap gap-3"><a class="chip' + (envFilter === 'all' ? ' is-active' : '') + '" href="#/app/deployments">' + T('All environments', 'كل البيئات') + '</a>' +
        '<a class="chip' + (envFilter === 'production' ? ' is-active' : '') + '" href="#/app/deployments?env=production">' + T('Production', 'إنتاج') + '</a>' +
        '<a class="chip' + (envFilter === 'preview' ? ' is-active' : '') + '" href="#/app/deployments?env=preview">' + T('Preview', 'معاينة') + '</a></div>' +
        '<select class="select" style="max-width:240px" data-projfilter><option value="all">' + T('All projects', 'كل المشاريع') + '</option>' +
          Store.state.projects.map(function (p) { return '<option value="' + p.id + '"' + (projectFilter === p.id ? ' selected' : '') + '>' + esc(p.name) + '</option>'; }).join('') + '</select>' +
      '</div>' +
      '<div class="card">' + (rows || '<div class="empty">' + icon('rocket') + '<h4>' + T('No deployments yet', 'مفيش نشر لسه') + '</h4><p>' + T('Build a project, then publish it here.', 'ابني مشروع وبعدها انشره هنا.') + '</p><button class="btn btn--gold btn--sm" data-new-deploy>' + T('New deployment', 'نشر جديد') + '</button></div>') + '</div>' +
      '<div class="notice mt-5">' + icon('alert') + '<div><strong>' + T('These URLs are not reachable.', 'الروابط دي مش شغالة.') + '</strong> ' + T('Deployments in this build are recorded locally to show the flow. No build runs, no files are uploaded and no domain is created.', 'النشر في النسخة دي بيتسجل محلياً لعرض المسار. مفيش بناء بيتم ولا ملفات بتترفع ولا دومين بيتعمل.') + '</div></div>';

    var out = {
      html: AppShell.render({ active: '/app/deployments', title: T('Deployments', 'النشر'), crumb: T('Workspace', 'المساحة'), content: content }),
      mount: AppShell.mount, title: 'Deployments — Buildora AI'
    };
    var base = out.mount;
    out.mount = function (root) {
      base(root);
      var pf = root.querySelector('[data-projfilter]');
      if (pf) pf.addEventListener('change', function () { Router.go('/app/deployments?project=' + pf.value + (envFilter !== 'all' ? '&env=' + envFilter : '')); });

      root.querySelectorAll('[data-log]').forEach(function (b) {
        b.addEventListener('click', function () {
          var d = Store.deployments().filter(function (x) { return x.id === b.getAttribute('data-log'); })[0];
          if (!d) return;
          UI.modal({
            title: T('Build log · ', 'سجل البناء · ') + d.commit,
            wide: true,
            body: '<div class="log" style="max-height:360px">' + (d.log || []).map(function (l, i) {
              return '<div class="log__line"><span class="log__t">' + String(i + 1).padStart(2, '0') + '</span><span class="log__tag log__tag--' + (i === d.log.length - 1 ? 'ok' : 'gen') + '">' + (i === d.log.length - 1 ? 'done' : 'step') + '</span><span>' + esc(l) + '</span></div>';
            }).join('') + '</div><p class="tiny muted mt-3">' + T('Duration ', 'المدة ') + d.duration + 's · ' + I18N.date(d.createdAt, true) + '</p>',
            footer: '<button class="btn btn--soft btn--sm" data-close>' + T('Close', 'إغلاق') + '</button>'
          });
        });
      });
      root.querySelectorAll('[data-copyurl]').forEach(function (b) {
        b.addEventListener('click', function () {
          var d = Store.deployments().filter(function (x) { return x.id === b.getAttribute('data-copyurl'); })[0];
          if (d) UI.copy(d.url);
        });
      });
      root.querySelectorAll('[data-rollback]').forEach(function (b) {
        b.addEventListener('click', function () {
          UI.confirm({ title: T('Roll back to this build?', 'ترجع للبناء ده؟'), body: T('A new deployment record is created from this build. Nothing is executed.', 'هيتعمل سجل نشر جديد من البناء ده. مفيش تنفيذ حقيقي.'), confirm: T('Roll back', 'ارجع') }).then(function (yes) {
            if (!yes) return;
            Store.rollback(b.getAttribute('data-rollback'));
            UI.toast(T('Rollback recorded', 'الرجوع اتسجل'), 'ok');
            Router.refresh();
          });
        });
      });
      root.querySelectorAll('[data-new-deploy]').forEach(function (b) {
        b.addEventListener('click', function () { openDeployModal(); });
      });
    };

    function openDeployModal() {
      var ready = Store.state.projects;
      if (!ready.length) { UI.toast(T('Create a project first', 'اعمل مشروع الأول'), 'err'); return; }
      UI.modal({
        title: T('New deployment', 'نشر جديد'),
        body: '<div class="field"><label class="label">' + T('Project', 'المشروع') + '</label><select class="select" data-dproj>' + ready.map(function (p) {
          return '<option value="' + p.id + '">' + esc(p.name) + (p.status === 'ready' ? '' : ' — ' + T('not built yet', 'لسه مش مبني')) + '</option>';
        }).join('') + '</select></div>' +
          '<div class="field mt-4"><label class="label">' + T('Environment', 'البيئة') + '</label><select class="select" data-denv><option value="preview">' + T('Preview', 'معاينة') + '</option><option value="production">' + T('Production', 'إنتاج') + '</option></select></div>' +
          '<div class="notice notice--warn mt-4">' + icon('alert') + '<div>' + T('Simulated deployment: a record and a log are created in this browser. The URL will not resolve.', 'نشر محاكاة: سجل ولوج بيتعملوا في المتصفح. الرابط مش هيشتغل.') + '</div></div>',
        footer: '<button class="btn btn--ghost btn--sm" data-close>' + T('Cancel', 'إلغاء') + '</button><button class="btn btn--gold btn--sm" data-start>' + T('Start deployment', 'ابدأ النشر') + '</button>',
        onMount: function (panel) {
          panel.querySelector('[data-start]').addEventListener('click', function () {
            var pid = panel.querySelector('[data-dproj]').value;
            var env = panel.querySelector('[data-denv]').value;
            var proj = Store.project(pid);
            var slug = proj.slug + (env === 'preview' ? '-preview' : '');
            var dep = Store.addDeployment({ projectId: pid, env: env, status: 'building', url: 'https://' + slug + '.buildora.app', log: [] });
            UI.closeModal();
            var steps = ['Queued build for ' + proj.name, 'Installed dependencies (npm ci)', 'Generated Prisma client', 'Compiled ' + Object.keys(proj.files).length + ' files', 'Optimised assets', 'Uploaded to edge storage', 'Deployment ready'];
            var i = 0, log = [];
            UI.modal({
              title: T('Deploying ', 'بنشر ') + proj.name,
              wide: true,
              body: '<div class="log" data-deploylog style="max-height:300px"><div class="log__line"><span class="log__t">00</span><span class="log__tag log__tag--plan">queue</span><span>' + T('Starting…', 'بيبدأ…') + '</span></div></div>' +
                '<div class="progress mt-4"><div class="progress__bar" data-bar style="width:6%"></div></div>',
              footer: null,
              onMount: function (panel) {
                var box = panel.querySelector('[data-deploylog]');
                var bar = panel.querySelector('[data-bar]');
                (function tick() {
                  if (!document.body.contains(box)) return;
                  if (i >= steps.length) {
                    Store.updateDeployment(dep.id, { status: 'ready', duration: 62 + i, log: log });
                    Store.updateProject(pid, { deployCount: (proj.deployCount || 0) + 1 });
                    Store.log('deploy', 'Deployed ' + proj.name + ' to ' + env, pid);
                    Store.notify('Deployment ready', proj.name + ' finished deploying to ' + env + '.', 'deploy', pid);
                    setTimeout(function () { UI.closeModal(); UI.toast(T('Deployment recorded (simulated)', 'النشر اتسجل (محاكاة)'), 'ok'); Router.refresh(); }, 500);
                    return;
                  }
                  log.push(steps[i]);
                  var d = document.createElement('div');
                  d.className = 'log__line is-new';
                  d.innerHTML = '<span class="log__t">' + String(i + 1).padStart(2, '0') + '</span><span class="log__tag log__tag--gen">step</span><span></span>';
                  d.lastElementChild.textContent = steps[i];
                  box.appendChild(d); box.scrollTop = box.scrollHeight;
                  bar.style.width = Math.round((i + 1) / steps.length * 100) + '%';
                  i++;
                  setTimeout(tick, 420);
                })();
              }
            });
          });
        }
      });
    }
    return out;
  };
})();
