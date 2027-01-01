/* Buildora AI — live engine. Drives the builder, the projects list and the preview
   from the real backend instead of the local rules. Every failure is shown as a
   failure; nothing here invents a successful build. */
window.Live = (function () {
  var BASE = 'https://buildora-api-hubk.onrender.com';
  var TKEY = 'buildora.live.token';
  var SKEY = 'buildora.live.synced';
  function T(en, ar) { return (window.T ? window.T(en, ar) : en); }
  var netHook = null;
  document.addEventListener('buildora:netretry', function (ev) { if (netHook) netHook('retry', ev.detail || {}); });
  document.addEventListener('buildora:netrestart', function (ev) { if (netHook) netHook('restart', ev.detail || {}); });
  function token() { try { return localStorage.getItem(TKEY) || ''; } catch (e) { return ''; } }
  function setToken(t) { try { localStorage.setItem(TKEY, t); } catch (e) {} }

  function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

  /* A dropped connection (a redeploy restarting the service, a phone losing
     signal) is not an error the user caused. Retry it, say so in the log, and
     only then report what happened. */
  function isNetErr(e) {
    return !!e && (e.name === 'TypeError' || /failed to fetch|network ?error|load failed|fetch failed|networkerror/i.test(String(e.message || '')));
  }
  function notifyRetry(attempt, max) {
    try { document.dispatchEvent(new CustomEvent('buildora:netretry', { detail: { attempt: attempt, max: max } })); } catch (e) {}
  }
  function notifyRestart(alive) {
    try { document.dispatchEvent(new CustomEvent('buildora:netrestart', { detail: { alive: !!alive } })); } catch (e) {}
  }
  async function probeHealth(timeoutMs) {
    try {
      var ctrl = (typeof AbortController !== 'undefined') ? new AbortController() : null;
      var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, timeoutMs || 6000) : null;
      var r = await fetch(BASE + '/api/health', { cache: 'no-store', signal: ctrl ? ctrl.signal : undefined });
      if (timer) clearTimeout(timer);
      if (!r.ok) return false;
      var j = await r.json();
      return !!(j && j.ok);
    } catch (e) { return false; }
  }

  async function reqOnce(path, opts) {
    var headers = { 'content-type': 'application/json' };
    if (token()) headers.authorization = 'Bearer ' + token();
    var res = await fetch(BASE + path, {
      method: opts.method || 'GET',
      headers: headers,
      body: opts.body ? JSON.stringify(opts.body) : undefined
    });
    var data = null;
    try { data = await res.json(); } catch (e) {}
    if (!res.ok) {
      var msg = (data && (data.error || data.detail)) || ('HTTP ' + res.status);
      var err = new Error(typeof msg === 'string' ? msg : JSON.stringify(msg));
      err.status = res.status;
      throw err;
    }
    return data;
  }

  async function req(path, opts) {
    opts = opts || {};
    var method = opts.method || 'GET';
    // only retry a call that is safe to repeat: reads, and the edit/build calls
    var repeatable = opts.retry === true || method === 'GET' || /\/(chat|build|deploy|suggest)$/.test(path);
    var max = repeatable ? 3 : 1;
    var last = null;
    for (var attempt = 1; attempt <= max; attempt++) {
      try { return await reqOnce(path, opts); }
      catch (e) {
        last = e;
        if (!isNetErr(e)) throw e;
        if (attempt < max) { notifyRetry(attempt, max); await sleep(attempt === 1 ? 900 : 2200); continue; }
      }
    }
    // out of retries: find out whether the engine is there at all
    var alive = await probeHealth(7000);
    notifyRestart(alive);
    var err = new Error(alive
      ? T('The engine restarted while that request was in flight and it is back now. Nothing was saved. Send it again and it will go through.',
          'المحرك اتعاد تشغيله وأنت بتبعت، ورجع شغال دلوقتي. مفيش حاجة اتسجلت. ابعت تاني وهتعدي.')
      : T('The engine is unreachable right now, so that change was not applied. Check the connection and send it again.',
          'المحرك مش متاح دلوقتي، فالتعديل مأخدش. اتأكد من النت وابعته تاني.'));
    err.code = alive ? 'ENGINE_RESTARTED' : 'ENGINE_UNREACHABLE';
    err.cause = last;
    throw err;
  }

  async function ensureToken() {
    if (token()) return token();
    var d = await req('/api/session', { method: 'POST', body: {} });
    setToken(d.token);
    return d.token;
  }

  function toStore(apiProject, files) {
    var existing = Store.project(apiProject.id);
    var patch = {
      id: apiProject.id, live: true, apiStatus: apiProject.status,
      name: apiProject.name, type: apiProject.type, lang: apiProject.lang,
      prompt: apiProject.brief, status: apiProject.status === 'ready' ? 'ready' : (apiProject.status === 'failed' ? 'draft' : 'draft'),
      previewUrl: BASE + '/preview/' + apiProject.id + '/',
      provider: apiProject.provider, model: apiProject.model,
      apiFiles: files || {}, apiLog: apiProject.log || [],
      error: apiProject.error || null, updatedAt: apiProject.updatedAt
    };
    if (existing) { Store.updateProject(apiProject.id, patch); return existing; }
    var p = Store.createProject({ name: apiProject.name, type: apiProject.type, lang: apiProject.lang, prompt: apiProject.brief, status: patch.status });
    Store.updateProject(p.id, patch);
    return Store.project(apiProject.id);
  }

  async function syncProjects() {
    await ensureToken();
    var d = await req('/api/projects');
    var list = d.projects || [];
    for (var i = 0; i < list.length; i++) toStore(list[i]);
    return list;
  }

  async function fetchProject(id) {
    await ensureToken();
    var d = await req('/api/projects/' + id);
    toStore(d.project, d.files);
    return d;
  }

  async function createProject(body) {
    await ensureToken();
    var d = await req('/api/projects', { method: 'POST', body: body });
    toStore(d.project);
    return d.project;
  }

  async function build(id) { await ensureToken(); return req('/api/projects/' + id + '/build', { method: 'POST' }); }
  async function chat(id, text) { await ensureToken(); return req('/api/projects/' + id + '/chat', { method: 'POST', body: { text: text } }); }
  async function deploy(id) { await ensureToken(); return req('/api/projects/' + id + '/deploy', { method: 'POST' }); }

  /* ---- live builder view: replaces the scripted one for live projects ---- */
  function builderView(ctx) {
    var esc = UI.esc, icon = UI.icon;
    var id = (ctx && ctx.params && ctx.params.id) || (ctx && ctx.id);
    var p = Store.project(id);
    if (!p) { location.hash = '#/app/projects'; return { html: '<div class="p-6"></div>' }; }
    if (!p.live) return sampleView(p, esc, icon);

    var tabs = [['build', 'Build', 'البناء', 'wand'], ['code', 'Code', 'الكود', 'code']];
    var bar = '<div class="ws-bar"><a class="icon-btn" href="#/app/projects/' + id + '" title="' + T('Project overview', 'نظرة المشروع') + '">' + icon('arrowLeft') + '</a>' +
      '<div style="min-width:0"><div class="ws-bar__name truncate">' + esc(p.name) + '</div><div class="ws-bar__sub">' + T('Live engine', 'المحرك الحقيقي') + ' · ' + esc(p.provider || '—') + (p.model ? ' · ' + esc(p.model) : '') + '</div></div>' +
      '<div class="ws-tabs">' + tabs.map(function (t) {
        return '<a class="ws-tab' + (t[0] === 'build' ? ' is-active' : '') + '" href="#/app/projects/' + id + '/' + t[0] + '">' + icon(t[3]) + T(t[1], t[2]) + '</a>';
      }).join('') + '</div>' +
      '<div class="row gap-3" style="margin-inline-start:auto"><button class="btn btn--gold btn--xs" data-deploy>' + icon('rocket', 13) + T('Deploy', 'نشر') + '</button></div></div>';

    var body = '<div class="ws-split" style="display:grid;grid-template-columns:minmax(320px,1fr) minmax(360px,1.2fr);height:calc(100vh - 116px)">' +
      '<div class="ws-pane" style="display:flex;flex-direction:column;min-height:0;border-inline-end:1px solid var(--border)">' +
        '<div class="ws-pane" style="flex:1;overflow:auto;padding:14px" data-chat></div>' +
        '<div style="padding:12px;border-top:1px solid var(--border)">' +
          '<textarea class="textarea" data-prompt placeholder="' + T('Describe a change in plain language…', 'اوصف تعديل بلغة عادية…') + '"></textarea>' +
          '<div class="row between mt-3"><span class="tiny faint" data-state></span>' +
          '<button class="btn btn--gold btn--sm" data-send>' + T('Send', 'ابعت') + icon('send') + '</button></div></div></div>' +
      '<div class="ws-pane" style="display:flex;flex-direction:column;min-height:0">' +
        '<div class="row between" style="padding:10px 14px;border-bottom:1px solid var(--border)">' +
          '<h4 style="font-size:11px;letter-spacing:.1em;text-transform:uppercase;color:var(--faint)">' + T('Build log', 'سجل البناء') + '</h4>' +
          '<div class="row gap-2"><span class="tiny faint mono" data-status></span>' +
          '<a class="btn btn--outline btn--xs" data-open target="_blank" rel="noopener">' + T('Open preview', 'افتح المعاينة') + '</a></div></div>' +
        '<div class="log" data-log style="flex:1;overflow:auto;padding:8px 14px"></div>' +
        '<div style="border-top:1px solid var(--border);padding:10px 14px;max-height:38%;overflow:auto">' +
          '<h4 style="font-size:11px;letter-spacing:.1em;text-transform:uppercase;color:var(--faint);margin-bottom:8px">' + T('Files', 'الملفات') + '</h4>' +
          '<div data-files></div><pre class="mono" data-fileview style="display:none;white-space:pre-wrap;font-size:11px;margin-top:8px;max-height:220px;overflow:auto"></pre></div>' +
        '<div class="prev-stage" style="flex:1;min-height:200px;position:relative">' +
          '<iframe class="prev-frame" data-frame title="' + T('Preview', 'معاينة') + '" style="width:100%;height:100%;border:0;background:#fff"></iframe>' +
          '<div data-prevnote style="position:absolute;inset:0;display:grid;place-items:center;text-align:center;padding:20px;background:rgba(11,18,32,.94);color:#a9b6d0;font-size:13px;line-height:1.6"></div>' +
          '<a data-open2 class="btn btn--outline btn--xs" target="_blank" rel="noopener" style="position:absolute;top:10px;inset-inline-end:10px">' + T('Open in new tab', 'افتح في تاب جديد') + '</a>' +
        '</div>' +
      '</div></div>';

    var html = AppShell.render({ active: '/app/projects', flush: true, title: p.name, crumb: T('Builder', 'البناء'), content: '<div class="ws">' + bar + body + '</div>' });
    var out = { html: html, title: p.name + ' — ' + T('Builder', 'البناء') };
    out.mount = function (root) {
      AppShell.mount(root);
      var chatEl = root.querySelector('[data-chat]'), logEl = root.querySelector('[data-log]');
      var statusEl = root.querySelector('[data-status]'), stateEl = root.querySelector('[data-state]');
      var frame = root.querySelector('[data-frame]'), filesEl = root.querySelector('[data-files]');
      var fileView = root.querySelector('[data-fileview]'), openBtn = root.querySelector('[data-open]');
      var prevNote = root.querySelector('[data-prevnote]'), openBtn2 = root.querySelector('[data-open2]');
      var ta = root.querySelector('[data-prompt]'), sendBtn = root.querySelector('[data-send]');
      var data = { messages: [], files: {}, log: [], status: p.apiStatus || 'draft', previewUrl: p.previewUrl };
      var timer = null;

      /* The preview pane must never depend on the API being free at that moment,
         and it must not reload itself on every poll. It is loaded once per
         finished build, with a health-check style probe first, backoff retries,
         and an explicit "the engine is busy building" note instead of the
         browser's own timeout page. */
      var previewLoadedFor = null;
      function note(text, showRetry) {
        if (!prevNote) return;
        prevNote.style.display = 'grid';
        prevNote.innerHTML = '<div><p style="margin:0 0 10px">' + esc(text) + '</p>' +
          (showRetry ? '<button class="btn btn--outline btn--xs" data-prevretry>' + T('Retry', 'حاول تاني') + '</button>' : '') + '</div>';
        var b = prevNote.querySelector('[data-prevretry]');
        if (b) b.addEventListener('click', function () { loadPreview(0); });
      }
      function hideNote() { if (prevNote) prevNote.style.display = 'none'; }

      function loadPreview(attempt) {
        var url = data.previewUrl;
        if (!url) return;
        attempt = attempt || 0;
        note(attempt
          ? T('The engine is busy building. Retrying the preview…', 'المحرك مشغول بالبناء. بحاول أفتح المعاينة تاني…')
          : T('Loading the preview…', 'بفتح المعاينة…'));
        var ctrl = (typeof AbortController !== 'undefined') ? new AbortController() : null;
        var to = ctrl ? setTimeout(function () { ctrl.abort(); }, 10000) : null;
        fetch(url, { cache: 'no-store', mode: 'no-cors', signal: ctrl ? ctrl.signal : undefined })
          .then(function () {
            if (to) clearTimeout(to);
            hideNote();
            previewLoading = false;
            previewLoadedFor = url;
            frame.src = url + (url.indexOf('?') > -1 ? '&' : '?') + 'v=' + Date.now();
          })
          .catch(function () {
            if (to) clearTimeout(to);
            if (attempt >= 4) {
              previewLoading = false;
              note(T('The preview is not loading right now. Open it in a new tab, or press retry.',
                     'المعاينة مش بتحمّل دلوقتي. افتحها في تاب جديد أو دوس حاول تاني.'), true);
              return;
            }
            var wait = [2000, 4000, 8000, 12000][attempt] || 12000;
            note(T('The engine is busy building. Retrying the preview in ' + Math.round(wait / 1000) + 's…',
                   'المحرك مشغول بالبناء. بحاول أفتح المعاينة تاني بعد ' + Math.round(wait / 1000) + ' ثانية…'));
            setTimeout(function () { loadPreview(attempt + 1); }, wait);
          });
      }

      var previewLoading = false;
      var lastStatus = data.status;
      function setPreview(force) {
        if (!data.previewUrl) return;
        openBtn.href = data.previewUrl;
        if (openBtn2) openBtn2.href = data.previewUrl;
        var finished = lastStatus !== 'ready' && data.status === 'ready';
        lastStatus = data.status;
        if (previewLoading && !force) return;
        if (!force && !finished && previewLoadedFor === data.previewUrl) return;
        previewLoading = true;
        loadPreview(0);
      }
      function paintLog() {
        logEl.innerHTML = (data.log || []).map(function (l) {
          var cls = l.level === 'ok' ? 'ok' : (l.level === 'err' ? 'err' : (l.level === 'warn' ? 'warn' : 'gen'));
          return '<div class="log__line"><span class="log__t">' + (l.t || '').slice(11, 19) + '</span><span class="log__tag log__tag--' + cls + '">' + esc(l.level || '') + '</span><span>' + esc(l.text || '') + '</span></div>';
        }).join('') || '<div class="log__line"><span class="log__t">—</span><span class="log__tag log__tag--dim">idle</span><span>' + T('No build yet.', 'مفيش بناء لسه.') + '</span></div>';
        logEl.scrollTop = logEl.scrollHeight;
      }
      function paintChat() {
        chatEl.innerHTML = data.messages.map(function (m) {
          var mine = m.role === 'user';
          return '<div class="msg' + (mine ? ' msg--user' : '') + '"><span class="msg__av">' + (mine ? UI.initials(Store.state.session.name) : 'AI') + '</span>' +
            '<div class="msg__body"><div class="msg__meta">' + (mine ? T('You', 'إنت') : 'Buildora') + '</div><p>' + esc(m.content) + '</p></div></div>';
        }).join('');
        // one-tap next steps, each one runs through the normal edit path
        var sug = data.suggestions || [];
        if (sug.length && data.status === 'ready') {
          chatEl.insertAdjacentHTML('beforeend',
            '<div class="msg"><div class="msg__body"><div class="msg__meta">' + T('Next steps for this site', 'خطوات تالية للموقع') + '</div>' +
            '<div class="row gap-2" style="flex-wrap:wrap">' +
            sug.map(function (x, i) {
              return '<button class="btn btn--outline btn--xs" data-suggest="' + i + '">' + esc(x.title) + '</button>';
            }).join('') + '</div></div></div>');
          chatEl.querySelectorAll('[data-suggest]').forEach(function (b) {
            b.addEventListener('click', function () {
              var item = sug[parseInt(b.getAttribute('data-suggest'), 10)];
              if (!item) return;
              ta.value = item.prompt;
              ta.focus();
              send();
            });
          });
        }
        chatEl.scrollTop = chatEl.scrollHeight;
      }
      function paintFiles() {
        var names = Object.keys(data.files || {});
        filesEl.innerHTML = names.length ? names.map(function (n) {
          return '<div class="palette-item" data-file="' + esc(n) + '" style="cursor:pointer">' + icon('code', 13) + '<span class="truncate">' + esc(n) + '</span><span class="tiny faint">' + data.files[n].length + '</span></div>';
        }).join('') : '<p class="tiny muted">' + T('No files yet.', 'مفيش ملفات لسه.') + '</p>';
        filesEl.querySelectorAll('[data-file]').forEach(function (el) {
          el.addEventListener('click', function () {
            fileView.style.display = 'block';
            fileView.textContent = data.files[el.getAttribute('data-file')];
          });
        });
      }
      function paintStatus() {
        statusEl.textContent = data.status;
        var busy = data.status === 'building' || data.status === 'thinking';
        sendBtn.disabled = busy; ta.disabled = busy;
        stateEl.textContent = busy ? T('working…', 'شغال…') : T('ready', 'جاهز');
      }
      function apply(d) {
        if (d.project) {
          data.status = d.project.status; data.log = d.project.log || [];
          if (d.project.suggestions) data.suggestions = d.project.suggestions;
          if (d.project.provider) p.provider = d.project.provider;
          if (d.project.model) p.model = d.project.model;
          Store.updateProject(id, { apiStatus: d.project.status, apiLog: data.log, provider: d.project.provider, model: d.project.model, status: d.project.status === 'ready' ? 'ready' : 'draft', error: d.project.error });
        }
        if (d.files) data.files = d.files;
        if (d.messages) data.messages = d.messages;
        paintLog(); paintChat(); paintFiles(); paintStatus(); setPreview();
      }
      function poll() {
        clearInterval(timer);
        timer = setInterval(function () {
          if (!document.body.contains(root)) { clearInterval(timer); return; }
          fetchProject(id).then(function (d) {
            apply(d);
            if (d.project.status !== 'building' && d.project.status !== 'thinking') clearInterval(timer);
          }).catch(function () {});
        }, 2500);
      }

      apply({ project: { status: p.apiStatus, log: p.apiLog || [], provider: p.provider, model: p.model }, files: p.apiFiles || {} });
      fetchProject(id).then(function (d) {
        apply(d);
        var nfiles = Object.keys(d.files || {}).length;
        if (d.project.status === 'building' || d.project.status === 'thinking') { poll(); return; }
        // An empty project must never sit there doing nothing: start the real build now.
        if (nfiles === 0 && d.project.status !== 'failed') {
          data.status = 'building'; paintStatus();
          logEl.innerHTML = '<div class="log__line"><span class="log__tag log__tag--info">info</span><span>' +
            esc(T('No files yet, starting the real build now.', 'مفيش ملفات لسه، بيبدأ البناء الحقيقي دلوقتي.')) + '</span></div>';
          build(id).catch(function () {});
          poll();
        }
      })
        .catch(function (e) { logEl.innerHTML = '<div class="log__line"><span class="log__tag log__tag--err">error</span><span>' + esc(e.message) + '</span></div>'; });

      function addLog(level, text) {
        data.log.push({ t: new Date().toISOString(), level: level, text: text });
        paintLog();
      }
      netHook = function (kind, d) {
        if (kind === 'retry') {
          addLog('warn', T('Connection dropped. Retrying (' + d.attempt + '/' + (d.max - 1) + ')…',
                           'الاتصال قطع. بحاول تاني (' + d.attempt + '/' + (d.max - 1) + ')…'));
          stateEl.textContent = T('reconnecting…', 'بيرجع يتصل…');
        } else if (kind === 'restart' && !d.alive) {
          addLog('warn', T('The engine is not answering. Waiting for it to come back…', 'المحرك مش بيرد. مستني يرجع…'));
        }
      };
      function send(textOverride, isResume) {
        var explicit = typeof textOverride === 'string';
        var text = (explicit ? textOverride : ta.value).trim();
        if (!text) return;
        if (!explicit) { ta.value = ''; data.messages.push({ role: 'user', content: text }); paintChat(); }
        sendBtn.disabled = true;
        var ready = Object.keys(data.files || {}).length > 0;
        var call = ready
          ? chat(id, text)
          : req('/api/projects/' + id + '/chat', { method: 'POST', body: { text: text } })
              .catch(function (e) { if (isNetErr(e)) throw e; return build(id); });
        call.then(function () { data.status = ready ? 'thinking' : 'building'; paintStatus(); poll(); })
          .catch(function (e) {
            // The engine restarted under us: say so, then resume the same edit once it answers.
            if ((e.code === 'ENGINE_RESTARTED' || e.code === 'ENGINE_UNREACHABLE') && !isResume) {
              data.messages.push({ role: 'assistant', content: e.message });
              paintChat();
              addLog('warn', T('The engine restarted mid-edit. Holding the edit and resuming when it is back.',
                               'المحرك اتعاد تشغيله وسط التعديل. محتفظ بالتعديل وهكمّل لما يرجع.'));
              var tries = 0;
              (function waitAndResume() {
                probeHealth(6000).then(function (ok) {
                  if (ok) { addLog('ok', T('Engine is back. Resuming the edit.', 'المحرك رجع. بكمّل التعديل.')); send(text, true); return; }
                  tries++;
                  if (tries > 10) {
                    addLog('err', T('The engine did not come back. Your edit was not applied; press Send to try again.',
                                    'المحرك مرجعش. التعديل مأخدش؛ دوس ابعت تجرب تاني.'));
                    sendBtn.disabled = false;
                    return;
                  }
                  setTimeout(waitAndResume, 3000);
                });
              })();
              return;
            }
            UI.toast(e.message, 'err');
            data.messages.push({ role: 'assistant', content: T('That did not go through: ', 'الطلب متمش: ') + e.message });
            paintChat(); sendBtn.disabled = false;
          });
      }
      sendBtn.addEventListener('click', send);
      ta.addEventListener('keydown', function (e) { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } });

      root.querySelector('[data-deploy]').addEventListener('click', function () {
        var btn = root.querySelector('[data-deploy]');
        btn.disabled = true; btn.innerHTML = '<span class="spin"></span>' + T('Deploying', 'جاري النشر');
        deploy(id).then(function (d) {
          var url = d.deployment.url;
          Store.addDeployment({ projectId: id, env: 'production', status: 'ready', url: url, createdAt: new Date().toISOString(), duration: 1, commit: (d.deployment.id || '').slice(0, 7), log: d.deployment.log || [] });
          UI.toast(T('Deployed: ', 'اتنشر: ') + url, 'ok');
          btn.disabled = false; btn.innerHTML = icon('rocket', 13) + T('Deploy', 'نشر');
          var line = document.createElement('div');
          line.className = 'log__line';
          line.innerHTML = '<span class="log__tag log__tag--ok">deploy</span><span><a href="' + url + '" target="_blank" rel="noopener">' + esc(url) + '</a></span>';
          logEl.appendChild(line); logEl.scrollTop = logEl.scrollHeight;
        }).catch(function (e) {
          UI.toast(T('Deploy failed: ', 'النشر فشل: ') + e.message, 'err');
          btn.disabled = false; btn.innerHTML = icon('rocket', 13) + T('Deploy', 'نشر');
        });
      });
    };
    return out;
  }

  /* Demo projects that were never created on the engine. They are labelled as
     samples and offer a real action; no scripted assistant ever answers here. */
  function sampleView(p, esc, icon) {
    var html = AppShell.render({
      active: '/app/projects', title: p.name + ' — ' + T('Sample', 'نموذج'),
      content: '<div class="wrap sec" style="max-width:720px">' +
        '<span class="badge badge--warn">' + T('Sample project', 'مشروع نموذجي') + '</span>' +
        '<h1 class="h2" style="margin-top:12px">' + esc(p.name) + '</h1>' +
        '<p class="muted">' + T('This came from the demo data, not from the engine. It has no real files and no real build. Build it for real and it becomes a live project with a real preview and a real deploy.',
          'ده من بيانات الديمو، مش من المحرك. مفيش ملفات حقيقية ولا بناء حقيقي. ابنيه بجد وهيبقى مشروع حقيقي بمعاينة ونشر.') + '</p>' +
        (p.prompt ? '<div class="plan-box" style="margin-top:16px"><h4>' + T('Its brief', 'الوصف') + '</h4><p class="tiny muted">' + esc(p.prompt) + '</p></div>' : '') +
        '<div class="row gap-3" style="margin-top:20px"><button class="btn btn--gold" data-realize>' + icon('wand') + T('Build a real version with the engine', 'ابني نسخة حقيقية بالمحرك') + '</button>' +
        '<a class="btn btn--outline" href="#/app/projects">' + T('Back to projects', 'رجوع للمشاريع') + '</a></div></div>'
    });
    var out = { html: html, title: p.name + ' — ' + T('Sample', 'نموذج') };
    out.mount = function (root) {
      AppShell.mount(root);
      var b = root.querySelector('[data-realize]');
      if (!b) return;
      b.addEventListener('click', function () {
        b.disabled = true;
        b.innerHTML = '<span class="spin"></span>' + T('Creating on the engine', 'جاري الإنشاء على المحرك');
        Live.createProject({
          name: p.name, type: p.type || 'website', lang: p.lang || 'en',
          brief: p.prompt || ('A ' + (p.type || 'website') + ' project called ' + p.name)
        }).then(function (created) {
          Router.go('/app/projects/' + created.id + '/build');
        }).catch(function (err) {
          b.disabled = false;
          b.innerHTML = T('Try again', 'جرّب تاني');
          UI.toast(T('The engine could not create it: ', 'المحرك مش قادر ينشئه: ') + err.message, 'err');
        });
      });
    };
    return out;
  }

  function install() {
    if (window.Views) window.Views.builder = builderView;
    // refresh live projects on every workspace visit
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[href^="#/app"]');
      if (a) syncProjects().catch(function () {});
    }, true);
    // the app may have rendered before this file loaded: re-render builder routes
    if (location.hash.indexOf('/build') > -1) {
      setTimeout(function () { if (window.Router && Router.refresh) Router.refresh(); }, 60);
    }
    if (Store.state && Store.state.session) {
      syncProjects().then(function (list) {
        if (list.length) UI.toast(list.length + ' ' + T('live project(s) loaded from the engine', 'مشروع من المحرك الحقيقي'), 'ok');
      }).catch(function () {});
    }
  }

  return { BASE: BASE, req: req, ensureToken: ensureToken, syncProjects: syncProjects, fetchProject: fetchProject, createProject: createProject, build: build, chat: chat, deploy: deploy, install: install, builderView: builderView };
})();

document.addEventListener('DOMContentLoaded', function () { setTimeout(function () { try { Live.install(); } catch (e) { console.error(e); } }, 0); });
