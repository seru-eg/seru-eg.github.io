/* SERU — seafarer case tracking. ES5, no dependencies. */
(function () {
  'use strict';
  var CFG = window.SERU_CONFIG || window.FANAR_CONFIG || {};
  var SB = CFG.supabaseUrl || '';
  var KEY = CFG.supabaseKey || '';
  var state = { token: null, user: null };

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

  function msg(kind, text) {
    var b = $('sMsg');
    if (!b) return;
    b.className = 'form-msg ' + kind;
    b.innerHTML = text;
  }

  function signIn() {
    var email = $('sEmail').value, pass = $('sPass').value;
    if (!email || !pass) return;
    $('sLogin').disabled = true;
    api('POST', '/auth/v1/token?grant_type=password', { email: email, password: pass }, function (st, d) {
      if (st === 200 && d && d.access_token) { done(d); return; }
      api('POST', '/auth/v1/signup', { email: email, password: pass }, function (st2, d2) {
        if (st2 === 200 && d2 && d2.access_token) { done(d2); return; }
        $('sLogin').disabled = false;
        msg('err', ar() ? 'البريد أو كلمة السر غير صحيحة.' : 'Wrong email or password.');
      });
    });
  }

  function done(d) {
    state.token = d.access_token;
    state.user = d.user;
    try { localStorage.setItem('fanar_seafarer', d.access_token); } catch (e) {}
    $('sLogin').disabled = false;
    show();
  }

  function show() {
    $('sAuth').style.display = 'none';
    $('sPanel').style.display = 'block';
    $('sWho').innerHTML = (state.user && state.user.email) ? state.user.email : '';
    loadCases();
  }

  function loadCases() {
    api('POST', '/rest/v1/rpc/my_case', {}, function (st, d) {
      var box = $('sCases');
      if (st !== 200 || !d) {
        box.innerHTML = '<div class="empty">' + (ar() ? 'تعذر تحميل القضايا.' : 'Could not load your cases.') + '</div>';
        return;
      }
      if (!d.length) {
        box.innerHTML = '<div class="empty">' + (ar() ? 'مفيش قضايا مربوطة بحسابك لسه. دخّل كود المتابعة اللي بعته لك المحامي.' : 'No cases linked to your account yet. Enter the tracking code your lawyer sent you.') + '</div>';
        return;
      }
      var h = '';
      for (var i = 0; i < d.length; i++) {
        var c = d[i];
        h += '<div class="panel"><h2 style="margin-top:0">' + esc(c.title) + '</h2>';
        h += '<p class="small" style="margin:0 0 10px">' + (ar() ? 'المحامي: ' : 'Lawyer: ') + esc(c.lawyer_name || '—') + ' · ' + (ar() ? 'المحكمة: ' : 'Court: ') + esc(c.court || '—') + '</p>';
        h += '<p><b>' + (ar() ? 'المرحلة الحالية: ' : 'Current stage: ') + '</b><span class="badge badge-gold">' + esc(c.stage) + '</span></p>';
        if (c.limitation_date) h += '<p class="small">' + (ar() ? 'آخر ميعاد مسجل: ' : 'Recorded deadline: ') + esc(c.limitation_date) + '</p>';
        var list = c.checklist || [];
        var missing = [];
        for (var k = 0; k < list.length; k++) if (!list[k].done) missing.push(list[k].label);
        if (list.length) {
          h += '<h3>' + (ar() ? 'المستندات' : 'Documents') + '</h3><ul class="kv">';
          for (var j = 0; j < list.length; j++) {
            h += '<li>' + (list[j].done ? '✅ ' : '⬜ ') + esc(list[j].label) + '</li>';
          }
          h += '</ul>';
          if (missing.length) h += '<p class="small"><b>' + (ar() ? 'ناقص: ' : 'Missing: ') + '</b>' + esc(missing.join(' · ')) + '</p>';
          else h += '<p class="small"><b>' + (ar() ? 'كل المستندات وصلت.' : 'All documents received.') + '</b></p>';
        }
        h += '</div>';
      }
      box.innerHTML = h;
    }, state.token);
  }

  function linkCase() {
    var code = ($('sCode').value || '').replace(/\s+/g, '').toUpperCase();
    if (!code) return;
    api('POST', '/rest/v1/rpc/link_case', { code: code }, function (st, d) {
      if (st === 200 && d === true) { msg('ok', ar() ? 'تم ربط القضية.' : 'Case linked.'); loadCases(); }
      else msg('err', ar() ? 'الكود غير صحيح أو مربوط بحساب تاني.' : 'The code is wrong or already linked to another account.');
    }, state.token);
  }

  function boot() {
    if (!$('sLogin')) return;
    var t = null;
    try { t = localStorage.getItem('fanar_seafarer'); } catch (e) {}
    if (t) {
      state.token = t;
      api('GET', '/auth/v1/user', null, function (st, d) {
        if (st === 200 && d && d.id) { state.user = d; show(); }
        else { try { localStorage.removeItem('fanar_seafarer'); } catch (e) {} }
      }, t);
    }
    $('sLogin').onclick = signIn;
    $('sLink').onclick = linkCase;
    $('sLogout').onclick = function () {
      try { localStorage.removeItem('fanar_seafarer'); } catch (e) {}
      state.token = null;
      $('sPanel').style.display = 'none';
      $('sAuth').style.display = 'block';
    };
  }

  if (document.addEventListener) document.addEventListener('DOMContentLoaded', boot);
  else window.onload = boot;
})();
