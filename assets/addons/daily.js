/* ===========================================================
   SERU — «قانون النهارده» page (page 7)
   Public: today's tip + archive. Admin: add / edit / delete tips.
   =========================================================== */
(function () {
  'use strict';
  var A = window.SERU_ADD;
  var token = null;
  var adminEmail = '';

  function T(ar, en) {
    return '<span data-ar="' + A.esc(ar) + '" data-en="' + A.esc(en) + '">' + A.esc(ar) + '</span>';
  }
  function msg(el, kind, html) {
    if (!el) return;
    el.className = 'add-msg on ' + kind;
    el.innerHTML = html;
    A.relang();
  }
  function hideMsg(el) { if (el) el.className = 'add-msg'; }

  function dayIndex() {
    var d = new Date(), start = new Date(d.getFullYear(), 0, 0);
    return Math.floor((d - start) / 86400000);
  }
  function bundledFor(offset) {
    var tips = window.SERU_TIPS || [];
    if (!tips.length) return null;
    var i = (dayIndex() - (offset || 0)) % tips.length;
    if (i < 0) i += tips.length;
    var t = tips[i];
    var d = new Date();
    d.setDate(d.getDate() - (offset || 0));
    return {
      day: A.todayISO(d), title_ar: t.t_ar, title_en: t.t_en,
      body_ar: t.b_ar, body_en: t.b_en, src: 'builtin'
    };
  }

  function card(tip, compact) {
    var h = '';
    h += '<div class="add-lod">';
    h += '<p class="day">' + A.esc(A.fmtDate(tip.day)) + ' · ' +
      (tip.src === 'db' ? T('من لوحة الإدارة', 'From the admin panel') : T('من أرشيف سرو', 'From the SERU archive')) + '</p>';
    h += '<h2 data-ar="' + A.esc(tip.title_ar || '') + '" data-en="' + A.esc(tip.title_en || tip.title_ar || '') + '">' + A.esc(tip.title_ar || '') + '</h2>';
    h += '<p class="body" data-ar="' + A.esc(tip.body_ar || '') + '" data-en="' + A.esc(tip.body_en || tip.body_ar || '') + '">' + A.esc(tip.body_ar || '') + '</p>';
    if (!compact) {
      h += '<div class="foot">' + T('معلومات عامة للتعريف، مش استشارة قانونية لحالة معينة. النص الرسمي للقانون هو المرجع.', 'General information, not legal advice on a particular case. The official text of the law is the reference.') + '</div>';
    }
    h += '</div>';
    return h;
  }

  function loadToday() {
    var box = A.$('lodToday');
    if (!box) return;
    box.innerHTML = '<div class="add-empty">' + T('بيتم التحميل...', 'Loading...') + '</div>';
    A.relang();
    var fallback = function () {
      var b = bundledFor(0);
      box.innerHTML = b ? card(b) : '<div class="add-empty">' + T('مفيش نصيحة لسه.', 'No tip yet.') + '</div>';
      A.relang();
    };
    if (!A.configured) { fallback(); return; }
    A.api('GET', '/rest/v1/daily_tips?select=day,title_ar,title_en,body_ar,body_en&active=eq.true&day=lte.' +
      A.todayISO() + '&order=day.desc&limit=1', null, function (st, d) {
        if (st === 200 && d && d.length && d[0].body_ar) {
          d[0].src = 'db';
          box.innerHTML = card(d[0]);
          A.relang();
        } else fallback();
      });
  }

  function loadArchive() {
    var box = A.$('lodArchive');
    if (!box) return;
    var renderBuiltin = function () {
      var h = '<ul class="add-lod-list">';
      for (var i = 1; i <= 7; i++) {
        var b = bundledFor(i);
        if (!b) break;
        h += '<li><span class="d">' + A.esc(A.fmtDate(b.day)) + '</span>';
        h += '<span class="t" data-ar="' + A.esc(b.title_ar) + '" data-en="' + A.esc(b.title_en) + '">' + A.esc(b.title_ar) + '</span>';
        h += '<p style="margin:4px 0 0" data-ar="' + A.esc(b.body_ar) + '" data-en="' + A.esc(b.body_en) + '">' + A.esc(b.body_ar) + '</p></li>';
      }
      h += '</ul>';
      box.innerHTML = h;
      A.relang();
    };
    if (!A.configured) { renderBuiltin(); return; }
    A.api('GET', '/rest/v1/daily_tips?select=day,title_ar,title_en,body_ar,body_en&active=eq.true&day=lt.' +
      A.todayISO() + '&order=day.desc&limit=14', null, function (st, d) {
        if (st !== 200 || !d || !d.length) { renderBuiltin(); return; }
        var h = '<ul class="add-lod-list">';
        for (var i = 0; i < d.length; i++) {
          h += '<li><span class="d">' + A.esc(A.fmtDate(d[i].day)) + '</span>';
          h += '<span class="t" data-ar="' + A.esc(d[i].title_ar || '') + '" data-en="' + A.esc(d[i].title_en || d[i].title_ar || '') + '">' + A.esc(d[i].title_ar || '') + '</span>';
          h += '<p style="margin:4px 0 0" data-ar="' + A.esc(d[i].body_ar || '') + '" data-en="' + A.esc(d[i].body_en || d[i].body_ar || '') + '">' + A.esc(d[i].body_ar || '') + '</p></li>';
        }
        h += '</ul>';
        box.innerHTML = h;
        A.relang();
      });
  }

  /* ---------- admin ---------- */
  function showAdmin() {
    var box = A.$('lodAdmin');
    if (!box) return;
    box.style.display = 'block';
    A.$('lodLoginBox').style.display = 'none';
    A.$('lodEditor').style.display = 'block';
    A.$('lodWho').innerHTML = A.esc(adminEmail || '');
    var d = A.$('tDay');
    if (d && !d.value) d.value = A.todayISO();
    loadList();
  }

  function loadList() {
    var box = A.$('tList');
    if (!box) return;
    box.innerHTML = '<p class="loading">' + T('بيتم التحميل...', 'Loading...') + '</p>';
    A.relang();
    A.api('GET', '/rest/v1/daily_tips?select=id,day,title_ar,title_en,body_ar,body_en,active&order=day.desc&limit=40', null, function (st, d) {
      if (st !== 200 || !d) {
        box.innerHTML = '<div class="add-empty">' + T('تعذر تحميل القائمة. اتأكد إن جدول النصائح متظبط وإنك داخل بحساب الأدمن.', 'Could not load the list. Check that the tips table exists and that you are signed in as the administrator.') + '</div>';
        A.relang();
        return;
      }
      if (!d.length) {
        box.innerHTML = '<div class="add-empty">' + T('مفيش نصائح محفوظة. اكتب أول واحدة فوق.', 'No tips saved yet. Write the first one above.') + '</div>';
        A.relang();
        return;
      }
      var h = '<div class="add-tbl-wrap"><table class="add-tbl"><thead><tr>' +
        '<th>' + T('اليوم', 'Day') + '</th><th>' + T('العنوان', 'Title') + '</th>' +
        '<th>' + T('ظاهر', 'Live') + '</th><th>' + T('تعديل', 'Edit') + '</th></tr></thead><tbody>';
      for (var i = 0; i < d.length; i++) {
        var t = d[i];
        h += '<tr><td class="add-mono">' + A.esc(A.fmtDate(t.day)) + '</td>' +
          '<td>' + A.esc(t.title_ar || '') + '</td>' +
          '<td class="num">' + (t.active ? '✓' : '—') + '</td>' +
          '<td class="num"><button class="btn btn-ghost btn-sm" type="button" data-edit="' + A.esc(t.id) + '">' + T('تعديل', 'Edit') + '</button> ' +
          '<button class="btn btn-ghost btn-sm" type="button" data-del="' + A.esc(t.id) + '">' + T('حذف', 'Delete') + '</button></td></tr>';
      }
      h += '</tbody></table></div>';
      box.innerHTML = h;
      A.relang();
      var btns = box.getElementsByTagName('button'), j;
      for (j = 0; j < btns.length; j++) {
        if (btns[j].getAttribute('data-edit')) btns[j].onclick = function () { editTip(this.getAttribute('data-edit'), d); };
        if (btns[j].getAttribute('data-del')) btns[j].onclick = function () { delTip(this.getAttribute('data-del')); };
      }
    }, token);
  }

  function editTip(id, rows) {
    var i;
    for (i = 0; i < rows.length; i++) {
      if (String(rows[i].id) === String(id)) {
        A.$('tDay').value = String(rows[i].day).slice(0, 10);
        A.$('tTitleAr').value = rows[i].title_ar || '';
        A.$('tTitleEn').value = rows[i].title_en || '';
        A.$('tBodyAr').value = rows[i].body_ar || '';
        A.$('tBodyEn').value = rows[i].body_en || '';
        A.$('tActive').checked = !!rows[i].active;
        A.$('tSave').setAttribute('data-edit-id', rows[i].id);
        A.toast(T('اتحمّلت في المحرر — عدّل واحفظ.', 'Loaded into the editor — edit and save.'));
        window.scrollTo(0, A.$('lodEditor').offsetTop - 20);
        return;
      }
    }
  }

  function delTip(id) {
    if (!window.confirm('تحذف النصيحة دي؟')) return;
    A.api('DELETE', '/rest/v1/daily_tips?id=eq.' + encodeURIComponent(id), null, function (st) {
      if (st === 204 || st === 200) { loadList(); loadToday(); loadArchive(); }
      else msg(A.$('tMsg'), 'err', T('تعذر الحذف.', 'Could not delete.'));
    }, token);
  }

  function saveTip() {
    var m = A.$('tMsg');
    var day = A.$('tDay').value;
    var tAr = A.$('tTitleAr').value;
    var bAr = A.$('tBodyAr').value;
    if (!day || !bAr) {
      msg(m, 'err', T('التاريخ والنص العربي مطلوبين.', 'The date and the Arabic text are required.'));
      return;
    }
    var body = {
      day: day, title_ar: tAr, title_en: A.$('tTitleEn').value,
      body_ar: bAr, body_en: A.$('tBodyEn').value, active: !!A.$('tActive').checked
    };
    var editId = A.$('tSave').getAttribute('data-edit-id');
    var done = function (st) {
      if (st === 200 || st === 201 || st === 204) {
        msg(m, 'ok', T('اتحفظت النصيحة.', 'The tip was saved.'));
        A.$('tSave').removeAttribute('data-edit-id');
        loadList(); loadToday(); loadArchive();
      } else {
        msg(m, 'err', T('تعذر الحفظ. اتأكد إنك داخل بحساب الأدمن وإن الجدول متظبط.', 'Could not save. Check that you are signed in as the administrator and that the table exists.'));
      }
    };
    if (editId) {
      A.api('PATCH', '/rest/v1/daily_tips?id=eq.' + encodeURIComponent(editId), body, done, token);
    } else {
      A.api('GET', '/rest/v1/daily_tips?select=id&day=eq.' + encodeURIComponent(day), null, function (st, d) {
        if (st === 200 && d && d.length) {
          A.api('PATCH', '/rest/v1/daily_tips?id=eq.' + encodeURIComponent(d[0].id), body, done, token);
        } else {
          A.api('POST', '/rest/v1/daily_tips', body, done, token);
        }
      }, token);
    }
  }

  function login() {
    var e = A.$('lodEmail').value, p = A.$('lodPass').value;
    var m = A.$('lodLoginMsg');
    if (!e || !p) return;
    A.$('lodLogin').disabled = true;
    A.api('POST', '/auth/v1/token?grant_type=password', { email: e, password: p }, function (st, d) {
      A.$('lodLogin').disabled = false;
      if (st === 200 && d && d.access_token) {
        token = d.access_token;
        adminEmail = e;
        A.writeRaw('fanar_admin', d.access_token);
        showAdmin();
      } else {
        msg(m, 'err', T('البريد أو كلمة السر غير صحيحة.', 'Wrong email or password.'));
      }
    });
  }

  function boot() {
    if (!A.$('lodToday')) return;
    A.track('/law-of-day.html');
    loadToday();
    loadArchive();
    var t = A.adminToken();
    if (t) {
      A.api('GET', '/auth/v1/user', null, function (st, d) {
        if (st === 200 && d && d.id) {
          token = t;
          adminEmail = d.email || '';
          showAdmin();
        } else {
          A.$('lodAdmin').style.display = 'block';
          A.$('lodLoginBox').style.display = 'block';
        }
      }, t);
    } else {
      A.$('lodAdmin').style.display = 'block';
      A.$('lodLoginBox').style.display = 'block';
    }
    A.$('lodLogin').onclick = login;
    A.$('tSave').onclick = saveTip;
    A.$('tNew').onclick = function () {
      A.$('tDay').value = A.todayISO();
      A.$('tTitleAr').value = ''; A.$('tTitleEn').value = '';
      A.$('tBodyAr').value = ''; A.$('tBodyEn').value = '';
      A.$('tActive').checked = true;
      A.$('tSave').removeAttribute('data-edit-id');
      hideMsg(A.$('tMsg'));
    };
    var sel = A.$('langSel');
    if (sel && sel.addEventListener) sel.addEventListener('change', function () {
      setTimeout(function () { loadToday(); loadArchive(); }, 60);
    });
  }

  A.onReady(boot);
})();
