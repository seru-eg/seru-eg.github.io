/* SERU — wires the standalone components into the pages that own them.
   ES5, no dependencies. Loaded after chat/posts/appointments/ratings/myaccount. */
(function () {
  'use strict';
  var CFG = window.SERU_CONFIG || window.FANAR_CONFIG || {};
  var SB = CFG.supabaseUrl || CFG.supabase_url || '';
  var KEY = CFG.supabaseAnonKey || CFG.supabase_key || '';

  function $(id) { return document.getElementById(id); }
  function qs(k) {
    var m = new RegExp('[?&]' + k + '=([^&#]*)').exec(window.location.search);
    return m ? decodeURIComponent(m[1].replace(/\+/g, ' ')) : '';
  }
  function dict() { return (window.SERU_I18N && window.SERU_I18N.dict) || {}; }
  function t(ar) { var d = dict(); return d[ar] || ar; }
  function tFn() { return function (ar) { return t(ar); }; }

  function api(path, token, cb) {
    var x = new XMLHttpRequest();
    x.open('GET', SB + path, true);
    x.setRequestHeader('apikey', KEY);
    x.setRequestHeader('Authorization', 'Bearer ' + (token || KEY));
    x.onreadystatechange = function () {
      if (x.readyState !== 4) return;
      var d = null; try { d = JSON.parse(x.responseText); } catch (e) {}
      cb(x.status, d);
    };
    x.send(null);
  }

  function myLawyer(token, cb) {
    // the JWT subject is the auth user id; the lawyers row carries it in user_id
    var sub = '';
    try {
      var p = (token || '').split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
      sub = JSON.parse(atob(p)).sub;
    } catch (e) {}
    if (!sub) { cb(null); return; }
    api('/rest/v1/lawyers?select=id,full_name&user_id=eq.' + encodeURIComponent(sub), token, function (st, rows) {
      cb(st === 200 && rows && rows.length ? rows[0] : null);
    });
  }

  function page() {
    var b = document.body.className || '';
    if (b.indexOf('page-lawyer') > -1) lawyerPage();
    else if (b.indexOf('page-console') > -1) consolePage();
    else if (b.indexOf('page-case') > -1) casePage();
  }

  function lawyerPage() {
    var id = qs('id');
    if (!id) return;
    var posts = $('seru-posts'), appt = $('seru-appointment'), rate = $('seru-rating');
    if (posts && window.SERU_POSTS) window.SERU_POSTS.mount(posts, { lawyerId: id, editable: false, dict: dict(), t: tFn() });
    if (appt && window.SERU_APPT) window.SERU_APPT.mount(appt, { lawyerId: id, dict: dict(), t: tFn() });
    if (rate && window.SERU_RATE) window.SERU_RATE.mount(rate, { lawyerId: id, dict: dict(), t: tFn() });
  }

  function consolePage() {
    var token = null;
    try { token = localStorage.getItem('fanar_lawyer'); } catch (e) {}
    if (!token) return;
    var tries = 0;
    var iv = setInterval(function () {
      tries++;
      var panel = $('cPanel');
      if (panel && panel.style.display !== 'none') {
        clearInterval(iv);
        myLawyer(token, function (lw) {
          if (!lw) return;
          var posts = $('seru-posts-lawyer');
          if (posts && window.SERU_POSTS) window.SERU_POSTS.mount(posts, { lawyerId: lw.id, editable: true, token: token, dict: dict() });
          var appt = $('seru-appointments-lawyer');
          if (appt) loadAppointments(appt, lw.id, token);
          var chat = $('seru-chat-lawyer');
          if (chat && window.SERU_CHAT) mountChatWithCode(chat, 'lawyer');
        });
      }
      if (tries > 120) clearInterval(iv);
    }, 500);
  }

  function loadAppointments(el, lawyerId, token) {
    el.innerHTML = '<h3>' + t('طلبات المواعيد') + '</h3><p class="small">' + t('بيتم التحميل...') + '</p>';
    api('/rest/v1/appointments?select=id,client_name,client_phone,when_at,mode,status,note,created_at&lawyer_id=eq.' +
        encodeURIComponent(lawyerId) + '&order=created_at.desc&limit=100', token, function (st, rows) {
      if (st !== 200 || !rows || !rows.length) { el.innerHTML = '<h3>' + t('طلبات المواعيد') + '</h3><p class="small">' + t('مفيش طلبات مواعيد لسه.') + '</p>'; return; }
      var h = '<h3>' + t('طلبات المواعيد') + '</h3>';
      for (var i = 0; i < rows.length; i++) {
        var r = rows[i];
        h += '<div class="req"><div class="req-head"><h4>' + esc(r.client_name) + '</h4><span class="when">' +
             esc(String(r.when_at || r.created_at || '').slice(0, 16).replace('T', ' ')) + '</span></div>' +
             '<p class="small">' + esc(r.client_phone || '') + ' · ' + esc(r.status || '') + '</p>' +
             (r.note ? '<p>' + esc(r.note) + '</p>' : '') + '</div>';
      }
      el.innerHTML = h;
    });
  }

  function mountChatWithCode(el, role) {
    el.innerHTML = '<div class="field"><label>' + t('كود القضية') + '</label>' +
      '<input type="text" id="wireCode" placeholder="FN123456"></div>' +
      '<button class="btn btn-ghost btn-sm" type="button" id="wireOpen">' + t('فتح المحادثة') + '</button>' +
      '<div id="wireChatSlot"></div>';
    $('wireOpen').onclick = function () {
      var code = ($('wireCode').value || '').replace(/\s+/g, '').toUpperCase();
      if (!code) return;
      if (window.SERU_CHAT) window.SERU_CHAT.mount($('wireChatSlot'), { code: code, role: role, dict: dict(), t: t });
    };
  }

  function casePage() {
    var slot = $('seru-chat-case');
    if (!slot || !window.SERU_CHAT) return;
    var btn = $('sLink');
    if (btn) {
      var old = btn.onclick;
      btn.onclick = function () {
        if (old) old.call(this);
        setTimeout(function () {
          var code = ($('sCode').value || '').replace(/\s+/g, '').toUpperCase();
          if (code) window.SERU_CHAT.mount(slot, { code: code, role: 'client', dict: dict(), t: t });
        }, 900);
      };
    }
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function afterDict(fn) {
    var n = 0;
    (function chk() {
      if ((window.SERU_I18N && window.SERU_I18N.dict) || n > 30) { fn(); return; }
      n++; setTimeout(chk, 120);
    })();
  }
  afterDict(page);
  document.addEventListener('seru:dict', function () { setTimeout(page, 60); });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', page);
  else page();
})();
