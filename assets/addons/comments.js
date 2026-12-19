/* SERU — standalone comment list + form for a single post. ES5, no dependencies.
   Mount: SERU_COMMENTS.mount(el, {postId}) */
(function () {
  'use strict';
  var CFG = window.SERU_CONFIG || window.FANAR_CONFIG || {};
  var SB = CFG.supabaseUrl || CFG.supabase_url || '';
  var KEY = CFG.supabaseAnonKey || CFG.supabase_key || '';

  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }
  function t(ar, d) { return (d && d[ar]) || ar; }

  function api(method, path, body, token, cb) {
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
    var postId = opts.postId || el.getAttribute('data-post') || '';
    var token = opts.token || null;
    var d = opts.dict || (window.SERU_I18N && window.SERU_I18N.dict) || {};

    el.innerHTML =
      '<div class="comments-box"><div id="seruCmList"><p class="small">' + esc(t('بيتم التحميل...', d)) + '</p></div>' +
      '<div class="comment-form"><input type="text" id="seruCmName" placeholder="' + esc(t('اسمك', d)) + '">' +
      '<input type="text" id="seruCmBody" placeholder="' + esc(t('اكتب تعليق', d)) + '">' +
      '<button class="btn btn-ghost btn-sm" type="button" id="seruCmSend">' + esc(t('تعليق', d)) + '</button></div></div>';

    var list = el.querySelector('#seruCmList');
    function load() {
      api('GET', '/rest/v1/post_comments?select=id,name,body,created_at&post_id=eq.' +
          encodeURIComponent(postId) + '&order=created_at.asc&limit=200', null, token, function (st, rows) {
        if (st !== 200 || !rows || !rows.length) { list.innerHTML = '<p class="small">' + esc(t('مفيش تعليقات.', d)) + '</p>'; return; }
        var h = '';
        for (var i = 0; i < rows.length; i++) {
          h += '<div class="comment"><b>' + esc(rows[i].name) + '</b> ' + esc(rows[i].body) +
               ' <span class="when">' + esc(String(rows[i].created_at || '').slice(0, 10)) + '</span></div>';
        }
        list.innerHTML = h;
      });
    }
    el.querySelector('#seruCmSend').onclick = function () {
      var n = el.querySelector('#seruCmName').value;
      var b = el.querySelector('#seruCmBody').value;
      if (!n || !b) return;
      api('POST', '/rest/v1/rpc/add_comment', { p_post: postId, p_name: n, p_body: b }, null, function (st) {
        if (st === 200) { el.querySelector('#seruCmBody').value = ''; load(); }
      });
    };
    load();
    return { reload: load };
  }

  window.SERU_COMMENTS = { mount: mount };
  var auto = document.getElementById('seru-comments');
  if (auto) mount(auto, { postId: auto.getAttribute('data-post') || '' });
})();
