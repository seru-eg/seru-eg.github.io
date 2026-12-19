/* SERU — lawyer console. ES5, no dependencies. */
(function () {
  'use strict';
  var CFG = window.SERU_CONFIG || window.FANAR_CONFIG || {};
  var SB = CFG.supabaseUrl || '';
  var KEY = CFG.supabaseKey || '';
  var state = { token: null, user: null, cases: [], current: null };

  function $(id) { return document.getElementById(id); }
  function esc(s) { if (s === null || s === undefined) return ''; return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function ar() { return document.documentElement.getAttribute('lang') !== 'en'; }

  function api(method, path, body, cb, token) {
    var x = new XMLHttpRequest();
    x.open(method, SB + path, true);
    x.setRequestHeader('apikey', KEY);
    x.setRequestHeader('Authorization', 'Bearer ' + (token || KEY));
    if (body !== null && body !== undefined) x.setRequestHeader('Content-Type', 'application/json');
    x.onreadystatechange = function () {
      if (x.readyState !== 4) return;
      var d = null;
      try { d = x.responseText ? JSON.parse(x.responseText) : null; } catch (e) { d = null; }
      cb(x.status, d);
    };
    x.send(body === null || body === undefined ? null : JSON.stringify(body));
  }

  function msg(id, kind, text) {
    var b = $(id);
    if (!b) return;
    b.className = 'form-msg ' + kind;
    b.innerHTML = text;
  }

  function save(t) { try { localStorage.setItem('fanar_lawyer', t); } catch (e) {} }
  function load() { try { return localStorage.getItem('fanar_lawyer'); } catch (e) { return null; } }
  function clear() { try { localStorage.removeItem('fanar_lawyer'); } catch (e) {} }

  function login() {
    var email = $('cEmail').value, pass = $('cPass').value;
    if (!email || !pass) return;
    $('cLoginBtn').disabled = true;
    api('POST', '/auth/v1/token?grant_type=password', { email: email, password: pass }, function (st, d) {
      $('cLoginBtn').disabled = false;
      if (st === 200 && d && d.access_token) {
        state.token = d.access_token;
        state.user = d.user;
        save(d.access_token);
        showPanel();
      } else {
        msg('cLoginMsg', 'err', ar() ? 'البريد أو كلمة السر غير صحيحة.' : 'Wrong email or password.');
      }
    });
  }

  function showPanel() {
    $('cLogin').style.display = 'none';
    $('cPanel').style.display = 'block';
    $('cWho').innerHTML = (state.user && state.user.email) ? state.user.email : '';
    loadCases();
  }

  function loadCases() {
    api('GET', '/rest/v1/cases?select=*&order=created_at.desc', null, function (st, d) {
      if (st !== 200) { $('cList').innerHTML = '<div class="empty">' + (ar() ? 'انتهت الجلسة. سجّل الدخول تاني.' : 'Session expired. Sign in again.') + '</div>'; return; }
      state.cases = d || [];
      renderList();
      renderSummary();
      upcoming();
      try { if (window.Notification && Notification.permission === 'default') Notification.requestPermission(); } catch (e) {}
    }, state.token);
  }

  function upcoming() {
    var now = new Date();
    api('GET', '/rest/v1/hearings?select=at,court,case_id&at=gte.' + encodeURIComponent(now.toISOString()) + '&order=at.asc&limit=50', null, function (st, d) {
      if (st !== 200 || !d || !d.length) return;
      var A = ar();
      var soon = [], day = [];
      for (var i = 0; i < d.length; i++) {
        var t = new Date(d[i].at);
        var hrs = (t.getTime() - now.getTime()) / 3600000;
        if (hrs <= 1.5) soon.push(d[i]);
        else if (hrs <= 24) day.push(d[i]);
      }
      if (!soon.length && !day.length) return;
      var h = '<div class="panel" style="border-top-color:#8C2020">';
      if (soon.length) {
        h += '<p style="margin:0 0 6px"><b>' + (A ? 'جلسة بعد ساعة:' : 'Hearing within an hour:') + '</b> ' +
          esc((soon[0].at || '').slice(0, 16).replace('T', ' ')) + ' — ' + esc(soon[0].court || '') + '</p>';
      }
      if (day.length) {
        h += '<p style="margin:0"><b>' + (A ? 'جلسة خلال 24 ساعة:' : 'Hearing within 24 hours:') + '</b> ' +
          esc((day[0].at || '').slice(0, 16).replace('T', ' ')) + ' — ' + esc(day[0].court || '') + '</p>';
      }
      h += '</div>';
      var box = $('cSummary');
      if (box) box.innerHTML = h + box.innerHTML;
      try {
        if (window.Notification && Notification.permission === 'granted') {
          if (soon.length) new Notification(A ? 'جلسة بعد ساعة' : 'Hearing within an hour', { body: soon[0].court || '' });
          else if (day.length) new Notification(A ? 'جلسة خلال 24 ساعة' : 'Hearing within 24 hours', { body: day[0].court || '' });
        }
      } catch (e) {}
    }, state.token);
  }

  function renderSummary() {
    var box = $('cSummary');
    if (!box) return;
    var today = new Date();
    var t0 = today.getFullYear() + '-' + ('0' + (today.getMonth() + 1)).slice(-2) + '-' + ('0' + today.getDate()).slice(-2);
    var soon = new Date(today.getTime() + 30 * 86400000);
    var t30 = soon.getFullYear() + '-' + ('0' + (soon.getMonth() + 1)).slice(-2) + '-' + ('0' + soon.getDate()).slice(-2);
    var open = 0, deadlines = [], lines = '';
    for (var i = 0; i < state.cases.length; i++) {
      var c = state.cases[i];
      if (c.status === 'open') open++;
      if (c.limitation_date && c.limitation_date >= t0 && c.limitation_date <= t30) {
        deadlines.push(c);
      }
    }
    deadlines.sort(function (a, b) { return a.limitation_date < b.limitation_date ? -1 : 1; });
    lines += '<div class="panel"><h2 style="margin-top:0">' + (ar() ? 'ملخص اليوم' : 'Today at a glance') + '</h2>';
    lines += '<p class="lead" style="margin:0 0 8px">' + (ar() ? 'قضايا مفتوحة: ' : 'Open cases: ') + '<b>' + open + '</b></p>';
    if (deadlines.length) {
      lines += '<p class="small" style="margin:0 0 6px"><b>' + (ar() ? 'مواعيد تقادم قريبة (خلال 30 يوم):' : 'Limitation dates within 30 days:') + '</b></p><ul>';
      for (var j = 0; j < deadlines.length; j++) {
        var days = Math.round((new Date(deadlines[j].limitation_date) - new Date(t0)) / 86400000);
        lines += '<li>' + esc(deadlines[j].title) + ' — <b>' + esc(deadlines[j].limitation_date) + '</b> (' + days + (ar() ? ' يوم' : ' days') + ')</li>';
      }
      lines += '</ul>';
    } else {
      lines += '<p class="small">' + (ar() ? 'مفيش مواعيد تقادم قريبة.' : 'No limitation dates coming up.') + '</p>';
    }
    lines += '<div class="form-card" style="margin-top:14px"><h3 style="margin-top:0">' + (ar() ? 'تنبيهات الموبايل (ntfy)' : 'Mobile alerts (ntfy)') + '</h3>' +
      '<p class="small">' + (ar() ? 'نزّل تطبيق ntfy المجاني، واشترك في موضوع خاص بك، وحط اسمه هنا — وهيوصلك تنبيه قبل الجلسة بيوم وقبلها بساعة حتى لو الموقع مقفول.' : 'Install the free ntfy app, subscribe to a private topic of your own and put its name here — you get an alert a day and an hour before a hearing even when the site is closed.') + '</p>' +
      '<div class="row"><div class="field" style="width:60%"><label>' + (ar() ? 'اسم الموضوع (Topic)' : 'Topic') + '</label><input type="text" id="ntfyTopic" value="' + esc(state.topic || '') + '" placeholder="seru-xxxxxxxx"></div>' +
      '<div class="field" style="width:36%"><label>&nbsp;</label><button class="btn btn-ghost btn-sm" type="button" id="ntfyTest">' + (ar() ? 'إرسال تجربة' : 'Send a test') + '</button></div></div>' +
      '<button class="btn btn-dark btn-sm" type="button" id="ntfySave">' + (ar() ? 'حفظ الموضوع' : 'Save the topic') + '</button>' +
      '<span class="small" id="ntfyMsg" style="margin-right:10px"></span></div>';
    box.innerHTML = lines;
    if ($('ntfySave')) $('ntfySave').onclick = function () {
      api('POST', '/rest/v1/rpc/set_ntfy', { topic: $('ntfyTopic').value }, function (st) {
        var m = $('ntfyMsg');
        if (m) m.innerHTML = (st === 200) ? (ar() ? 'اتحفظ.' : 'Saved.') : (ar() ? 'تعذر الحفظ.' : 'Could not save.');
      }, state.token);
    };
    if ($('ntfyTest')) $('ntfyTest').onclick = function () {
      api('POST', '/rest/v1/rpc/test_ntfy', {}, function (st, d) {
        var m = $('ntfyMsg');
        if (m) m.innerHTML = (st === 200 && d === true) ? (ar() ? 'اتبعت تجربة — شوف الموبايل.' : 'Test sent — check your phone.') : (ar() ? 'احفظ الموضوع الأول.' : 'Save the topic first.');
      }, state.token);
    };
  }

  function renderList() {
    var box = $('cList');
    if (!box) return;
    if (!state.cases.length) {
      box.innerHTML = '<div class="empty">' + (ar() ? 'مفيش قضايا مسجلة لسه. اضغط «+ قضية جديدة».' : 'No cases yet. Press “+ New case”.') + '</div>';
      return;
    }
    var h = '';
    for (var i = 0; i < state.cases.length; i++) {
      var c = state.cases[i];
      h += '<div class="req"><div class="req-head"><h3>' + esc(c.title) + '</h3><span class="when">' + esc((c.created_at || '').slice(0, 10)) + '</span></div>';
      h += '<p class="small" style="margin:0">' + (ar() ? 'مرحلة: ' : 'Stage: ') + '<b>' + esc(c.stage) + '</b> · ' + esc(c.court || '—') + (c.limitation_date ? ' · ' + (ar() ? 'آخر ميعاد ' : 'deadline ') + esc(c.limitation_date) : '') + '</p>';
      h += '<div class="actions"><button class="btn btn-dark btn-sm" data-open="' + esc(c.id) + '">' + (ar() ? 'فتح القضية' : 'Open case') + '</button></div></div>';
    }
    box.innerHTML = h;
    var btns = box.querySelectorAll('button[data-open]');
    for (var b = 0; b < btns.length; b++) btns[b].onclick = function () { openCase(this.getAttribute('data-open')); };
  }

  function openCase(id) {
    var c = null;
    for (var i = 0; i < state.cases.length; i++) if (state.cases[i].id === id) c = state.cases[i];
    if (!c) return;
    state.current = c;
    var box = $('cCase');
    box.innerHTML = '<p class="loading">' + (ar() ? 'بيتم التحميل...' : 'Loading...') + '</p>';
    api('GET', '/rest/v1/hearings?select=*&case_id=eq.' + id + '&order=at.asc', null, function (s1, hearings) {
      api('GET', '/rest/v1/case_tasks?select=*&case_id=eq.' + id + '&order=created_at.asc', null, function (s2, tasks) {
        api('GET', '/rest/v1/case_checklist?select=*&case_id=eq.' + id + '&order=created_at.asc', null, function (s3, checks) {
          api('GET', '/rest/v1/case_docs?select=*&case_id=eq.' + id + '&order=created_at.desc', null, function (s4, docs) {
            api('GET', '/rest/v1/case_events?select=*&case_id=eq.' + id + '&order=created_at.desc&limit=20', null, function (s5, events) {
              renderCase(c, hearings || [], tasks || [], checks || [], docs || [], events || []);
            }, state.token);
          }, state.token);
        }, state.token);
      }, state.token);
    }, state.token);
  }

  function renderCase(c, hearings, tasks, checks, docs, events) {
    var A = ar();
    var h = '<div class="panel"><h2 style="margin-top:0">' + esc(c.title) + '</h2>';
    h += '<p class="small">' + (A ? 'كود متابعة البحار: ' : 'Seafarer tracking code: ') + '<b>' + esc(c.access_code || '—') + '</b></p>';
    h += '<div class="row"><div class="field"><label>' + (A ? 'المرحلة' : 'Stage') + '</label><input type="text" id="ccStage" value="' + esc(c.stage) + '"></div>';
    h += '<div class="field"><label>' + (A ? 'آخر ميعاد (تقادم)' : 'Limitation date') + '</label><input type="date" id="ccLimit" value="' + esc(c.limitation_date || '') + '"></div></div>';
    h += '<button class="btn btn-dark btn-sm" id="ccSave" type="button">' + (A ? 'حفظ' : 'Save') + '</button></div>';

    h += '<div class="panel"><h3>' + (A ? 'الجلسات' : 'Hearings') + '</h3><ul class="kv">';
    if (hearings.length) {
      for (var i = 0; i < hearings.length; i++) {
        h += '<li><b>' + esc((hearings[i].at || '').slice(0, 16).replace('T', ' ')) + '</b> ' + esc(hearings[i].court || '') + ' ' + esc(hearings[i].note || '') + '</li>';
      }
    } else { h += '<li>' + (A ? 'مفيش جلسات مسجلة.' : 'No hearings recorded.') + '</li>'; }
    h += '</ul><div class="row"><div class="field"><input type="date" id="hDate"></div><div class="field"><input type="text" id="hCourt" placeholder="' + (A ? 'المحكمة' : 'Court') + '"></div></div>';
    h += '<button class="btn btn-ghost btn-sm" id="hAdd" type="button">' + (A ? '+ جلسة' : '+ Hearing') + '</button></div>';

    h += '<div class="panel"><h3>' + (A ? 'المهام' : 'Tasks') + '</h3><ul class="kv">';
    if (tasks.length) {
      for (var t = 0; t < tasks.length; t++) {
        h += '<li><label class="chk"><input type="checkbox" data-task="' + esc(tasks[t].id) + '"' + (tasks[t].done ? ' checked' : '') + '> ' + esc(tasks[t].title) + '</label></li>';
      }
    } else { h += '<li>' + (A ? 'مفيش مهام.' : 'No tasks.') + '</li>'; }
    h += '</ul><div class="row"><div class="field"><input type="text" id="tTitle" placeholder="' + (A ? 'مهمة جديدة' : 'New task') + '"></div></div>';
    h += '<button class="btn btn-ghost btn-sm" id="tAdd" type="button">' + (A ? '+ مهمة' : '+ Task') + '</button></div>';

    h += '<div class="panel"><h3>' + (A ? 'مستندات مطلوبة من البحار' : 'Documents required from the seafarer') + '</h3><ul class="kv">';
    if (checks.length) {
      for (var k = 0; k < checks.length; k++) {
        h += '<li><label class="chk"><input type="checkbox" data-check="' + esc(checks[k].id) + '"' + (checks[k].done ? ' checked' : '') + '> ' + esc(checks[k].label) + '</label></li>';
      }
    } else { h += '<li>' + (A ? 'مفيش بنود.' : 'No items.') + '</li>'; }
    h += '</ul><div class="row"><div class="field"><input type="text" id="kLabel" placeholder="' + (A ? 'مستند مطلوب' : 'Required document') + '"></div></div>';
    h += '<button class="btn btn-ghost btn-sm" id="kAdd" type="button">' + (A ? '+ بند' : '+ Item') + '</button></div>';

    h += '<div class="panel"><h3>' + (A ? 'أرشيف القضية' : 'Case archive') + '</h3><ul class="doc-list">';
    if (docs.length) {
      for (var d = 0; d < docs.length; d++) {
        h += '<li><a href="#" data-doc="' + esc(docs[d].path) + '">' + esc(docs[d].name || docs[d].path) + '</a></li>';
      }
    } else { h += '<li>' + (A ? 'مفيش مستندات.' : 'No documents.') + '</li>'; }
    h += '</ul><div class="filebox"><input type="file" id="dFile"></div><button class="btn btn-ghost btn-sm" id="dUp" type="button">' + (A ? 'رفع' : 'Upload') + '</button></div>';

    h += '<div class="panel"><h3>' + (A ? 'سجل الحركة' : 'Activity log') + '</h3><ul class="kv">';
    for (var e = 0; e < events.length; e++) {
      h += '<li class="small">' + esc((events[e].created_at || '').slice(0, 16).replace('T', ' ')) + ' — ' + esc(events[e].action || '') + ' ' + esc(events[e].detail || '') + '</li>';
    }
    h += '</ul></div>';
    $('cCase').innerHTML = h;

    $('ccSave').onclick = function () {
      api('PATCH', '/rest/v1/cases?id=eq.' + c.id, { stage: $('ccStage').value, limitation_date: $('ccLimit').value || null, updated_at: new Date().toISOString() }, function (st) {
        if (st === 204 || st === 200) { log(c.id, 'update', 'stage/deadline'); loadCases(); openCase(c.id); }
      }, state.token);
    };
    $('hAdd').onclick = function () {
      var d = $('hDate').value;
      if (!d) return;
      api('POST', '/rest/v1/hearings', { case_id: c.id, at: d + 'T09:00:00Z', court: $('hCourt').value }, function (st) {
        if (st === 201) { log(c.id, 'hearing', d); openCase(c.id); }
      }, state.token);
    };
    $('tAdd').onclick = function () {
      var v = $('tTitle').value;
      if (!v) return;
      api('POST', '/rest/v1/case_tasks', { case_id: c.id, title: v }, function (st) {
        if (st === 201) { log(c.id, 'task', v); openCase(c.id); }
      }, state.token);
    };
    $('kAdd').onclick = function () {
      var v = $('kLabel').value;
      if (!v) return;
      api('POST', '/rest/v1/case_checklist', { case_id: c.id, label: v }, function (st) {
        if (st === 201) { log(c.id, 'checklist', v); openCase(c.id); }
      }, state.token);
    };
    $('dUp').onclick = function () {
      var f = $('dFile') && $('dFile').files ? $('dFile').files[0] : null;
      if (!f) return;
      var ext = (f.name || 'file.pdf').split('.').pop().toLowerCase();
      var path = c.id + '/' + (new Date().getTime()) + '.' + ext;
      var x = new XMLHttpRequest();
      x.open('POST', SB + '/storage/v1/object/case-docs/' + path, true);
      x.setRequestHeader('apikey', KEY);
      x.setRequestHeader('Authorization', 'Bearer ' + state.token);
      x.setRequestHeader('Content-Type', f.type || 'application/octet-stream');
      x.onreadystatechange = function () {
        if (x.readyState !== 4) return;
        if (x.status >= 200 && x.status < 300) {
          api('POST', '/rest/v1/case_docs', { case_id: c.id, path: path, name: f.name, uploaded_by: 'lawyer' }, function () {
            log(c.id, 'document', f.name); openCase(c.id);
          }, state.token);
        }
      };
      x.send(f);
    };
    var tbs = document.querySelectorAll('input[data-task]');
    for (var q = 0; q < tbs.length; q++) tbs[q].onchange = function () {
      api('PATCH', '/rest/v1/case_tasks?id=eq.' + this.getAttribute('data-task'), { done: this.checked }, function () { }, state.token);
    };
    var cbs = document.querySelectorAll('input[data-check]');
    for (var w = 0; w < cbs.length; w++) cbs[w].onchange = function () {
      api('PATCH', '/rest/v1/case_checklist?id=eq.' + this.getAttribute('data-check'), { done: this.checked }, function () { }, state.token);
    };
    var dls = document.querySelectorAll('a[data-doc]');
    for (var z = 0; z < dls.length; z++) dls[z].onclick = function () { signDoc(this.getAttribute('data-doc')); return false; };
  }

  function signDoc(path) {
    api('POST', '/storage/v1/object/sign/case-docs/' + path, { expiresIn: 3600 }, function (st, d) {
      if (st === 200 && d && d.signedURL) window.open(SB + '/storage/v1' + d.signedURL, '_blank');
    }, state.token);
  }

  function log(caseId, action, detail) {
    api('POST', '/rest/v1/case_events', { case_id: caseId, action: action, detail: detail, actor: 'lawyer' }, function () { }, state.token);
  }

  function newCase() {
    var t = $('ncTitle').value;
    if (!t) { alert(ar() ? 'اكتب عنوان القضية' : 'Enter a case title'); return; }
    var code = 'FN' + Math.floor(Math.random() * 900000 + 100000);
    var body = {
      title: t,
      case_no: $('ncNo').value,
      type: $('ncType').value,
      court: $('ncCourt').value,
      other_party: $('ncOther').value,
      limitation_date: $('ncLimit').value || null,
      seafarer_name: $('ncSeafarer').value,
      lawyer_id: state.user.id,
      access_code: code
    };
    api('POST', '/rest/v1/cases', body, function (st) {
      if (st === 201 || st === 200) {
        $('cNewCaseBox').style.display = 'none';
        loadCases();
      } else {
        alert(ar() ? 'تعذر حفظ القضية.' : 'Could not save the case.');
      }
    }, state.token);
  }

  function boot() {
    if (!$('cLoginBtn')) return;
    var t = load();
    if (t) {
      state.token = t;
      api('GET', '/auth/v1/user', null, function (st, d) {
        if (st === 200 && d && d.id) { state.user = d; showPanel(); }
        else { clear(); state.token = null; }
      }, t);
    }
    $('cLoginBtn').onclick = login;
    $('cLogout').onclick = function () { clear(); state.token = null; $('cPanel').style.display = 'none'; $('cLogin').style.display = 'block'; };
    $('cNewCase').onclick = function () {
      var b = $('cNewCaseBox');
      b.style.display = b.style.display === 'none' ? 'block' : 'none';
    };
    $('ncSave').onclick = newCase;
  }

  if (document.addEventListener) document.addEventListener('DOMContentLoaded', boot);
  else window.onload = boot;
})();
