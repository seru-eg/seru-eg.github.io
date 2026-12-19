/* SERU — private chat between client and lawyer, keyed by the case code.
   ES5, no dependencies. Mount with: SERU_CHAT.mount(element, {code: 'FN123456'}) */
(function () {
  'use strict';
  var CFG = window.SERU_CONFIG || window.FANAR_CONFIG || {};
  var SB = CFG.supabaseUrl || CFG.supabase_url || '';
  var KEY = CFG.supabaseAnonKey || CFG.supabase_key || '';

  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function rpc(fn, body, cb) {
    var x = new XMLHttpRequest();
    x.open('POST', SB + '/rest/v1/rpc/' + fn, true);
    x.setRequestHeader('apikey', KEY);
    x.setRequestHeader('Authorization', 'Bearer ' + KEY);
    x.setRequestHeader('Content-Type', 'application/json');
    x.onreadystatechange = function () {
      if (x.readyState !== 4) return;
      var d = null;
      try { d = JSON.parse(x.responseText); } catch (e) { d = null; }
      cb(x.status, d);
    };
    x.send(JSON.stringify(body || {}));
  }

  function mount(el, opts) {
    if (!el) return;
    var code = (opts && opts.code) || el.getAttribute('data-code') || '';
    var t = (opts && opts.t) || function (ar) { return ar; };
    var who = (opts && opts.role) || 'client';

    el.innerHTML =
      '<div class="chat-box">' +
      '<div class="chat-head">' + esc(t('محادثة مع المحامي')) + '</div>' +
      '<div class="chat-list" id="seruChatList"><p class="small">' + esc(t('بيتم التحميل...')) + '</p></div>' +
      '<div class="chat-form">' +
      '<textarea id="seruChatBody" rows="2" placeholder="' + esc(t('اكتب رسالتك هنا')) + '"></textarea>' +
      '<button class="btn btn-gold btn-sm" type="button" id="seruChatSend">' + esc(t('إرسال')) + '</button>' +
      '</div></div>';

    var list = el.querySelector('#seruChatList');
    var box = el.querySelector('#seruChatBody');
    var btn = el.querySelector('#seruChatSend');

    function render(rows) {
      if (!rows || !rows.length) {
        list.innerHTML = '<p class="small">' + esc(t('مفيش رسائل لسه. اكتب أول رسالة.')) + '</p>';
        return;
      }
      var h = '';
      for (var i = 0; i < rows.length; i++) {
        var r = rows[i];
        var mine = (r.sender === who);
        h += '<div class="chat-msg ' + (mine ? 'mine' : 'other') + '">' +
             '<p>' + esc(r.body) + '</p>' +
             '<span class="when">' + esc(String(r.created_at || '').slice(0, 16).replace('T', ' ')) + '</span></div>';
      }
      list.innerHTML = h;
      list.scrollTop = list.scrollHeight;
    }

    function load() {
      rpc('chat_list', { p_code: code }, function (st, d) {
        if (st === 200 && d) render(d);
        else list.innerHTML = '<p class="small">' + esc(t('تعذر تحميل المحادثة.')) + '</p>';
      });
    }

    btn.onclick = function () {
      var body = (box.value || '').replace(/^\s+|\s+$/g, '');
      if (!body) return;
      btn.disabled = true;
      rpc('chat_send', { p_code: code, p_sender: who, p_body: body }, function (st) {
        btn.disabled = false;
        if (st === 200) { box.value = ''; load(); }
      });
    };

    load();
    return { reload: load };
  }

  window.SERU_CHAT = { mount: mount };

  var auto = document.getElementById('seru-chat');
  if (auto) {
    var dict = window.SERU_I18N && window.SERU_I18N.dict ? window.SERU_I18N.dict : null;
    mount(auto, {
      code: auto.getAttribute('data-code') || '',
      role: auto.getAttribute('data-role') || 'client',
      t: function (ar) { return (dict && dict[ar]) || ar; }
    });
  }
})();
