/* Buildora AI — code editor and database builder. */
(function () {
  var V = window.Views, esc = UI.esc, icon = UI.icon;

  function langOf(path) {
    if (/\.(tsx|ts)$/.test(path)) return 'TypeScript';
    if (/\.(js|mjs)$/.test(path)) return 'JavaScript';
    if (/\.css$/.test(path)) return 'CSS';
    if (/\.json$/.test(path)) return 'JSON';
    if (/\.prisma$/.test(path)) return 'Prisma';
    if (/\.dart$/.test(path)) return 'Dart';
    if (/\.ya?ml$/.test(path)) return 'YAML';
    if (/\.md$/.test(path)) return 'Markdown';
    return 'Text';
  }

  V.code = function (ctx) {
    var p = Store.project(ctx.params.id);
    if (!p) return V.notFound();
    var paths = Object.keys(p.files).sort();
    var open = ctx.query.file && p.files[ctx.query.file] != null ? ctx.query.file : (paths.filter(function (f) { return /app\/page\.tsx$/.test(f); })[0] || paths[0]);
    var groups = {};
    paths.forEach(function (f) {
      var parts = f.split('/');
      var dir = parts.length > 1 ? parts.slice(0, -1).join('/') : '';
      (groups[dir] = groups[dir] || []).push(f);
    });
    var tree = Object.keys(groups).sort().map(function (dir) {
      return (dir ? '<div class="ft-dir">' + icon('folder', 12) + esc(dir) + '</div>' : '') + groups[dir].map(function (f) {
        return '<div class="ft-node' + (f === open ? ' is-active' : '') + '" data-file="' + esc(f) + '">' + icon('file') + '<span class="truncate">' + esc(f.split('/').pop()) + '</span></div>';
      }).join('');
    }).join('');

    var content = p.files[open] || '';
    var lines = content.split('\n').length;
    var body = '<div class="ws-body" style="grid-template-columns:minmax(0,1fr)"><div class="code-wrap" style="border:0">' +
      '<div class="file-tree"><div class="row between" style="padding:4px 6px 8px"><span class="tiny faint">' + Object.keys(p.files).length + ' ' + T('files', 'ملف') + '</span>' +
        '<button class="icon-btn" data-newfile title="' + T('New file', 'ملف جديد') + '">' + icon('plus') + '</button></div>' + tree + '</div>' +
      '<div class="code-main"><div class="code-bar"><span class="code-file">' + icon('file', 13) + '<span data-filename>' + esc(open) + '</span><span class="dirty" data-dirty style="display:none"></span></span>' +
        '<span class="badge">' + langOf(open) + '</span><span class="tiny faint">' + lines + ' ' + T('lines', 'سطر') + '</span>' +
        '<div class="row gap-2" style="margin-inline-start:auto"><button class="btn btn--ghost btn--xs" data-versions>' + icon('clock', 13) + T('History', 'السجل') + '</button>' +
        '<button class="btn btn--ghost btn--xs" data-revert>' + T('Revert', 'تراجع') + '</button>' +
        '<button class="btn btn--gold btn--xs" data-save>' + icon('check', 13) + T('Save', 'حفظ') + '</button></div></div>' +
        '<div class="editor"><div class="gutter" data-gutter></div><div class="code-area"><textarea class="code-input" data-code spellcheck="false" wrap="off"></textarea></div></div></div></div></div>';

    var out = { html: WS(p, 'code', body), mount: AppShell.mount, title: p.name + ' — ' + T('Code', 'الكود') };
    out.mount = function (root) {
      AppShell.mount(root);
      var ta = root.querySelector('[data-code]');
      var gutter = root.querySelector('[data-gutter]');
      var dirty = root.querySelector('[data-dirty]');
      var nameEl = root.querySelector('[data-filename]');
      var currentPath = open;
      var original = content;

      function paintGutter() {
        var n = ta.value.split('\n').length;
        var html = '';
        for (var i = 1; i <= n; i++) html += i + '<br>';
        gutter.innerHTML = html;
      }
      function load(path) {
        var proj = Store.project(p.id);
        currentPath = path;
        ta.value = proj.files[path] || '';
        original = ta.value;
        nameEl.textContent = path;
        dirty.style.display = 'none';
        paintGutter();
        ta.scrollTop = 0;
        root.querySelectorAll('[data-file]').forEach(function (n) { n.classList.toggle('is-active', n.getAttribute('data-file') === path); });
      }
      ta.value = content; paintGutter();

      ta.addEventListener('input', function () { paintGutter(); dirty.style.display = ta.value !== original ? 'block' : 'none'; });
      ta.addEventListener('scroll', function () { gutter.scrollTop = ta.scrollTop; });
      ta.addEventListener('keydown', function (e) {
        if (e.key === 'Tab') {
          e.preventDefault();
          var s = ta.selectionStart, en = ta.selectionEnd;
          ta.value = ta.value.slice(0, s) + '  ' + ta.value.slice(en);
          ta.selectionStart = ta.selectionEnd = s + 2;
          paintGutter();
        }
        if ((e.metaKey || e.ctrlKey) && e.key === 's') { e.preventDefault(); save(); }
      });
      function save() {
        if (ta.value === original) { UI.toast(T('No changes to save', 'مفيش تغييرات تتحفظ'), 'err'); return; }
        Store.saveFile(p.id, currentPath, ta.value);
        original = ta.value;
        dirty.style.display = 'none';
        UI.toast(T('Saved ' + currentPath, 'اتحفظ ' + currentPath), 'ok');
      }
      root.querySelector('[data-save]').addEventListener('click', save);
      root.querySelector('[data-revert]').addEventListener('click', function () { ta.value = original; paintGutter(); dirty.style.display = 'none'; UI.toast(T('Reverted to the last saved version', 'رجع للنسخة المحفوظة'), 'ok'); });
      root.querySelectorAll('[data-file]').forEach(function (n) {
        n.addEventListener('click', function () {
          if (dirty.style.display === 'block') {
            UI.confirm({ title: T('Discard unsaved changes?', 'تسيب التغييرات؟'), body: T('Your edits to ' + currentPath + ' will be lost.', 'تعديلاتك على ' + currentPath + ' هتضيع.'), danger: true, confirm: T('Discard', 'سيب') }).then(function (yes) { if (yes) load(n.getAttribute('data-file')); });
          } else load(n.getAttribute('data-file'));
        });
      });
      root.querySelector('[data-newfile]').addEventListener('click', function () {
        UI.modal({
          title: T('New file', 'ملف جديد'),
          body: '<div class="field"><label class="label">' + T('Path', 'المسار') + '</label><input class="input input--mono" data-path placeholder="components/Footer.tsx" /></div>',
          footer: '<button class="btn btn--ghost btn--sm" data-close>' + T('Cancel', 'إلغاء') + '</button><button class="btn btn--gold btn--sm" data-ok>' + T('Create', 'اعمل') + '</button>',
          onMount: function (panel) {
            panel.querySelector('[data-ok]').addEventListener('click', function () {
              var path = panel.querySelector('[data-path]').value.trim();
              if (!path) { UI.toast(T('Enter a path', 'اكتب المسار'), 'err'); return; }
              var ok = Store.addFile(p.id, path, '// ' + path + '\n\nexport default function Component() {\n  return null;\n}\n');
              if (!ok) { UI.toast(T('That file already exists', 'الملف موجود بالفعل'), 'err'); return; }
              UI.closeModal(); Router.go('/app/projects/' + p.id + '/code?file=' + encodeURIComponent(path));
            });
          }
        });
      });
      root.querySelector('[data-versions]').addEventListener('click', function () {
        var proj = Store.project(p.id);
        var rows = proj.versions.filter(function (v) { return v.path === currentPath; }).slice(0, 12);
        UI.modal({
          title: T('History for ' + currentPath, 'سجل ' + currentPath),
          body: rows.length ? rows.map(function (v) {
            return '<div class="row between gap-4" style="padding:10px 0;border-bottom:1px solid var(--border)"><div><b style="font-size:12.5px">' + esc(v.label) + '</b><div class="tiny faint">' + I18N.date(v.ts, true) + '</div></div><button class="btn btn--soft btn--xs" data-restore="' + v.id + '">' + T('Restore', 'رجّع') + '</button></div>';
          }).join('') : '<p class="muted small">' + T('No saved versions of this file yet. Save an edit to create one.', 'مفيش نسخ محفوظة للملف ده. احفظ تعديل عشان تنشئ نسخة.') + '</p>',
          onMount: function (panel) {
            panel.querySelectorAll('[data-restore]').forEach(function (b) {
              b.addEventListener('click', function () {
                Store.restoreVersion(p.id, b.getAttribute('data-restore'));
                UI.closeModal(); UI.toast(T('Version restored', 'النسخة رجعت'), 'ok'); Router.refresh();
              });
            });
          }
        });
      });
    };
    return out;
  };

  /* ---------------- database ---------------- */
  function sqlFor(schema) {
    return schema.tables.map(function (t) {
      var cols = t.cols.map(function (c) {
        var line = '  "' + c.n + '" ' + (/String/.test(c.t) ? 'TEXT' : /Int/.test(c.t) ? 'INTEGER' : /Decimal/.test(c.t) ? 'DECIMAL(12,2)' : /Boolean/.test(c.t) ? 'BOOLEAN' : /DateTime/.test(c.t) ? 'TIMESTAMP' : 'TEXT');
        if (c.pk) line += ' PRIMARY KEY';
        if (c.uniq) line += ' UNIQUE';
        if (!c.pk && c.t.indexOf('?') === -1) line += ' NOT NULL';
        return line;
      }).join(',\n');
      return 'CREATE TABLE "' + t.name + '" (\n' + cols + '\n);';
    }).join('\n\n');
  }

  V.database = function (ctx) {
    var p = Store.project(ctx.params.id);
    if (!p) return V.notFound();
    var schema = p.schema;
    var fks = [];
    schema.tables.forEach(function (t) { t.cols.forEach(function (c) { if (c.fk) fks.push(t.name + '.' + c.n + ' → ' + c.fk); }); });

    var cards = schema.tables.map(function (t, ti) {
      return '<div class="tbl-card" data-table="' + ti + '"><div class="tbl-card__head">' + icon('database', 14) + '<b>' + esc(t.name) + '</b><span class="tiny faint" style="margin-inline-start:auto">' + t.cols.length + ' ' + T('columns', 'عمود') + '</span>' +
        '<button class="icon-btn" data-del-table="' + ti + '" title="' + T('Delete table', 'امسح الجدول') + '">' + icon('trash') + '</button></div>' +
        t.cols.map(function (c, ci) {
          return '<div class="col-row"><span class="mono">' + esc(c.n) + (c.pk ? ' <span class="flag">PK</span>' : '') + (c.uniq ? ' <span class="flag">UQ</span>' : '') + '</span>' +
            '<span class="tiny muted mono">' + esc(c.t) + '</span>' +
            '<span class="tiny faint">' + (c.fk ? 'FK' : '') + '</span>' +
            '<button class="icon-btn" data-del-col="' + ti + ':' + ci + '" title="' + T('Delete column', 'امسح العمود') + '">' + icon('x', 13) + '</button></div>';
        }).join('') +
        '<button class="btn btn--ghost btn--xs btn--block" style="border-radius:0" data-add-col="' + ti + '">' + icon('plus', 13) + T('Add column', 'عمود جديد') + '</button></div>';
    }).join('');

    var body = '<div class="ws-body" style="grid-template-columns:minmax(0,1fr)"><div class="ws-pane" style="padding:18px">' +
      '<div class="row between wrap gap-4 mb-5"><div><h2 style="font-size:16px">' + T('Database schema', 'قاعدة البيانات') + '</h2><p class="tiny muted mt-2">' + schema.provider + ' · ' + schema.tables.length + ' ' + T('tables', 'جدول') + ' · ' + fks.length + ' ' + T('relations', 'علاقة') + '</p></div>' +
        '<div class="row gap-3"><button class="btn btn--outline btn--sm" data-add-table>' + icon('plus') + T('New table', 'جدول جديد') + '</button>' +
        '<button class="btn btn--gold btn--sm" data-migrate>' + icon('database') + T('Apply migration', 'طبق الترحيل') + '</button></div></div>' +
      '<div class="db-grid">' + cards + '</div>' +
      (fks.length ? '<div class="card card--pad mt-5"><h3 class="h4">' + T('Relations', 'العلاقات') + '</h3><div class="col gap-3 mt-3">' + fks.map(function (f) {
        return '<div class="row gap-3 small"><span class="mono">' + esc(f.split(' → ')[0]) + '</span>' + icon('arrowRight', 14) + '<span class="mono">' + esc(f.split(' → ')[1]) + '</span></div>';
      }).join('') + '</div></div>' : '') +
      '<div class="notice mt-5">' + icon('info') + '<div>' + T('The schema is real: it drives the Prisma file in the code editor and the endpoints in the API explorer. Applying a migration only updates this browser.', 'الاسكيما حقيقية: بتغذي ملف Prisma في محرر الكود والـendpoints في مستكشف الـAPI. تطبيق الترحيل بيحدّث المتصفح بس.') + '</div></div>' +
      '</div></div>';

    var out = { html: WS(p, 'database', body), mount: AppShell.mount, title: p.name + ' — ' + T('Database', 'قاعدة البيانات') };
    out.mount = function (root) {
      AppShell.mount(root);
      function current() { return Store.project(p.id).schema; }
      function persist(s) { Store.saveSchema(p.id, s); }

      root.querySelector('[data-add-table]').addEventListener('click', function () {
        UI.modal({
          title: T('New table', 'جدول جديد'),
          body: '<div class="field"><label class="label">' + T('Table name', 'اسم الجدول') + '</label><input class="input" data-tname placeholder="Review" /></div>',
          footer: '<button class="btn btn--ghost btn--sm" data-close>' + T('Cancel', 'إلغاء') + '</button><button class="btn btn--gold btn--sm" data-ok>' + T('Create table', 'اعمل الجدول') + '</button>',
          onMount: function (panel) {
            panel.querySelector('[data-ok]').addEventListener('click', function () {
              var name = panel.querySelector('[data-tname]').value.trim().replace(/[^A-Za-z0-9_]/g, '');
              if (!name) { UI.toast(T('Name the table', 'اكتب اسم الجدول'), 'err'); return; }
              var s = JSON.parse(JSON.stringify(current()));
              s.tables.push({ name: name, cols: [{ n: 'id', t: 'String', pk: true }, { n: 'createdAt', t: 'DateTime' }] });
              persist(s); UI.closeModal(); UI.toast(T('Table created', 'الجدول اتعمل'), 'ok'); Router.refresh();
            });
          }
        });
      });
      root.querySelectorAll('[data-del-table]').forEach(function (b) {
        b.addEventListener('click', function () {
          var ti = +b.getAttribute('data-del-table');
          var s = JSON.parse(JSON.stringify(current()));
          var tname = s.tables[ti].name;
          UI.confirm({ title: T('Delete ' + tname + '?', 'تمسح ' + tname + '؟'), body: T('The table and its endpoints disappear from the schema. Generated code is not rewritten in this demo.', 'الجدول والـendpoints بتاعته هيختفوا من الاسكيما. الكود المولد مش هيتكتب تاني في الديمو.'), danger: true, confirm: T('Delete', 'امسح') }).then(function (yes) {
            if (!yes) return;
            s.tables.splice(ti, 1); persist(s); UI.toast(T('Table deleted', 'الجدول اتمسح'), 'ok'); Router.refresh();
          });
        });
      });
      root.querySelectorAll('[data-del-col]').forEach(function (b) {
        b.addEventListener('click', function () {
          var parts = b.getAttribute('data-del-col').split(':');
          var s = JSON.parse(JSON.stringify(current()));
          var t = s.tables[+parts[0]];
          if (t.cols[+parts[1]].pk) { UI.toast(T('Cannot delete the primary key', 'مش ممكن تمسح المفتاح الأساسي'), 'err'); return; }
          t.cols.splice(+parts[1], 1); persist(s); Router.refresh();
        });
      });
      root.querySelectorAll('[data-add-col]').forEach(function (b) {
        b.addEventListener('click', function () {
          var ti = +b.getAttribute('data-add-col');
          UI.modal({
            title: T('Add a column', 'عمود جديد'),
            body: '<div class="grid grid--2"><div class="field"><label class="label">' + T('Name', 'الاسم') + '</label><input class="input" data-cname placeholder="title" /></div>' +
              '<div class="field"><label class="label">' + T('Type', 'النوع') + '</label><select class="select" data-ctype><option>String</option><option>String?</option><option>Int</option><option>Decimal</option><option>Boolean</option><option>DateTime</option></select></div></div>',
            footer: '<button class="btn btn--ghost btn--sm" data-close>' + T('Cancel', 'إلغاء') + '</button><button class="btn btn--gold btn--sm" data-ok>' + T('Add', 'ضيف') + '</button>',
            onMount: function (panel) {
              panel.querySelector('[data-ok]').addEventListener('click', function () {
                var name = panel.querySelector('[data-cname]').value.trim().replace(/[^A-Za-z0-9_]/g, '');
                if (!name) { UI.toast(T('Name the column', 'اكتب اسم العمود'), 'err'); return; }
                var s = JSON.parse(JSON.stringify(current()));
                s.tables[ti].cols.push({ n: name, t: panel.querySelector('[data-ctype]').value });
                persist(s); UI.closeModal(); UI.toast(T('Column added', 'العمود اتضاف'), 'ok'); Router.refresh();
              });
            }
          });
        });
      });
      root.querySelector('[data-migrate]').addEventListener('click', function () {
        var sql = sqlFor(current());
        UI.modal({
          title: T('Migration preview', 'معاينة الترحيل'),
          wide: true,
          body: '<div class="api-resp" style="max-height:320px">' + esc(sql) + '</div>' +
            '<div class="notice notice--warn mt-4">' + icon('alert') + '<div>' + T('Nothing is executed. In the full product this runs against your PostgreSQL instance through Prisma migrate.', 'مفيش حاجة بتتنفذ. في المنتج الكامل ده بيتشغل على PostgreSQL بتاعك عبر Prisma migrate.') + '</div></div>',
          footer: '<button class="btn btn--ghost btn--sm" data-close>' + T('Close', 'إغلاق') + '</button><button class="btn btn--gold btn--sm" data-apply>' + T('Apply (simulated)', 'طبق (محاكاة)') + '</button>',
          onMount: function (panel) {
            panel.querySelector('[data-apply]').addEventListener('click', function () {
              Store.log('edit', 'Applied a schema migration in ' + p.name, p.id);
              Store.notify('Migration applied', 'Schema changes were applied to the demo project ' + p.name + '.', 'info', p.id);
              UI.closeModal(); UI.toast(T('Migration applied (simulated)', 'الترحيل اتطبق (محاكاة)'), 'ok');
            });
          }
        });
      });
    };
    return out;
  };
})();
