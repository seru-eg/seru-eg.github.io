/* SERU — client account: sign in / sign up, then own cases, appointments and feedback.
   ES5, no dependencies. Mount: SERU_ACCOUNT.mount(el) */
(function () {
  'use strict';
  var CFG = window.SERU_CONFIG || window.FANAR_CONFIG || {};
  var SB = CFG.supabaseUrl || CFG.supabase_url || '';
  var KEY = CFG.supabaseAnonKey || CFG.supabase_key || '';
  var SESSION = 'seru_client_session';

  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }
  function t(ar, d) { return (d && d[ar]) || ar; }

  function save(s) { try { localStorage.setItem(SESSION, JSON.stringify(s)); } catch (e) {} }
  function load() { try { return JSON.parse(localStorage.getItem(SESSION) || 'null'); } catch (e) { return null; } }
  function clear() { try { localStorage.removeItem(SESSION); } catch (e) {} }

  function call(method, path, body, token, cb) {
    var x = new XMLHttpRequest();
    x.open(method, SB + path, true);
    x.setRequestHeader('apikey', KEY);
    x.setRequestHeader('Authorization', 'Bearer ' + (token || KEY));
    x.setRequestHeader('Content-Type', 'application/json');
    x.onreadystatechange = function () {
      if (x.readyState !== 4) return;
      var d = null; try { d = JSON.parse(x.responseText); } catch (e) {}
      cb(x.status, d);
    };
    x.send(body ? JSON.stringify(body) : null);
  }

  function mount(el, opts) {
    if (!el) return;
    opts = opts || {};
    var d = opts.dict || (window.SERU_I18N && window.SERU_I18N.dict) || {};
    var s = load();

    if (!s || !s.access_token) {
      el.innerHTML =
        '<div class="account-box"><h3>' + esc(t('حسابي', d)) + '</h3>' +
        '<p class="small">' + esc(t('سجّل بحسابك عشان تشوف قضاياك ومواعيدك وتقييماتك في مكان واحد.', d)) + '</p>' +
        '<div class="field"><label>' + esc(t('البريد الإلكتروني', d)) + '</label><input type="email" id="accEmail"></div>' +
        '<div class="field"><label>' + esc(t('كلمة السر', d)) + '</label><input type="password" id="accPass"></div>' +
        '<button class="btn btn-gold btn-block" type="button" id="accLogin">' + esc(t('دخول', d)) + '</button>' +
        '<button class="btn btn-ghost btn-block" type="button" id="accSignup">' + esc(t('إنشاء حساب جديد', d)) + '</button>' +
        '<p class="form-msg" id="accMsg"></p></div>';
      var msg = el.querySelector('#accMsg');
      function auth(kind) {
        var email = el.querySelector('#accEmail').value;
        var pass = el.querySelector('#accPass').value;
        if (!email || !pass) { msg.className = 'form-msg err'; msg.innerHTML = esc(t('البريد وكلمة السر مطلوبين.', d)); return; }
        call('POST', '/auth/v1/' + (kind === 'signup' ? 'signup' : 'token?grant_type=password'),
             { email: email, password: pass }, null, function (st, data) {
          if ((st === 200 || st === 201) && data && data.access_token) {
            save({ access_token: data.access_token, email: email });
            mount(el, opts);
          } else if (kind === 'signup' && st === 200) {
            msg.className = 'form-msg ok';
            msg.innerHTML = esc(t('اتعمل حساب. لو مطلوب تأكيد على البريد، أكّده وبعدين سجّل الدخول.', d));
          } else {
            msg.className = 'form-msg err';
            msg.innerHTML = esc(t('البريد أو كلمة السر غير صحيحة.', d));
          }
        });
      }
      el.querySelector('#accLogin').onclick = function () { auth('login'); };
      el.querySelector('#accSignup').onclick = function () { auth('signup'); };
      return;
    }

    el.innerHTML =
      '<div class="account-box"><div class="account-head"><h3>' + esc(t('حسابي', d)) + '</h3>' +
      '<button class="btn btn-ghost btn-sm" type="button" id="accOut">' + esc(t('خروج', d)) + '</button></div>' +
      '<p class="small">' + esc(s.email || '') + '</p>' +
      '<h4>' + esc(t('قضاياي', d)) + '</h4><div id="accCases"><p class="small">' + esc(t('بيتم التحميل...', d)) + '</p></div>' +
      '<h4>' + esc(t('مواعيدي', d)) + '</h4><div id="accAppts"><p class="small">' + esc(t('بيتم التحميل...', d)) + '</p></div>' +
      '<h4>' + esc(t('تقييماتي', d)) + '</h4><div id="accFeed"><p class="small">' + esc(t('بيتم التحميل...', d)) + '</p></div>' +
      '</div>';

    el.querySelector('#accOut').onclick = function () { clear(); mount(el, opts); };

    function fill(id, rows, render) {
      var box = el.querySelector(id);
      if (!rows || !rows.length) { box.innerHTML = '<p class="small">' + esc(t('مفيش حاجة هنا لسه.', d)) + '</p>'; return; }
      var h = '';
      for (var i = 0; i < rows.length; i++) h += render(rows[i]);
      box.innerHTML = h;
    }

    call('POST', '/rest/v1/rpc/my_cases', {}, s.access_token, function (st, rows) {
      fill('#accCases', st === 200 ? rows : [], function (r) {
        return '<div class="row"><b>' + esc(r.title) + '</b> <span class="when">' +
               esc(r.stage || '') + (r.limitation_date ? ' · ' + esc(String(r.limitation_date).slice(0, 10)) : '') +
               '</span><span class="small">' + esc(r.lawyer_name || '') + '</span></div>';
      });
    });
    call('POST', '/rest/v1/rpc/my_appointments', {}, s.access_token, function (st, rows) {
      fill('#accAppts', st === 200 ? rows : [], function (r) {
        return '<div class="row"><b>' + esc(r.lawyer_name) + '</b> <span class="when">' +
               esc(String(r.when_at || '').slice(0, 16).replace('T', ' ')) + ' · ' + esc(r.status || '') + '</span></div>';
      });
    });
    call('POST', '/rest/v1/rpc/my_feedback', {}, s.access_token, function (st, rows) {
      fill('#accFeed', st === 200 ? rows : [], function (r) {
        return '<div class="row"><b>' + esc(r.lawyer_name) + '</b> <span class="when">' +
               esc(String(r.stars || '')) + '★</span><p class="small">' + esc(r.comment || '') + '</p></div>';
      });
    });
  }

  window.SERU_ACCOUNT = { mount: mount };
  function autoMount() {
    var auto = document.getElementById('seru-account');
    if (auto) mount(auto, {});
  }

  function afterDict(fn) {
    var n = 0;
    (function chk() {
      if ((window.SERU_I18N && window.SERU_I18N.dict) || n > 30) { fn(); return; }
      n++; setTimeout(chk, 120);
    })();
  }
  autoMount();
  afterDict(autoMount);
  document.addEventListener('seru:dict', function () { autoMount(); });
})();
