/* SERU — lawyer posts: write from the console, read on the public profile.
   ES5, no dependencies. Mount: SERU_POSTS.mount(el, {lawyerId, editable, token}) */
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
    x.setRequestHeader('Prefer', 'return=representation');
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
    var lawyerId = opts.lawyerId || el.getAttribute('data-lawyer') || '';
    var editable = !!opts.editable;
    var token = opts.token || null;
    var d = opts.dict || (window.SERU_I18N && window.SERU_I18N.dict) || {};

    var form = editable
      ? '<div class="post-form"><div class="field"><label>' + esc(t('عنوان المنشور', d)) +
        '</label><input type="text" id="seruPostTitle"></div><div class="field"><label>' +
        esc(t('نص المنشور', d)) + '</label><textarea id="seruPostBody" rows="4"></textarea></div>' +
        '<button class="btn btn-gold btn-sm" type="button" id="seruPostSave">' + esc(t('نشر', d)) +
        '</button><p class="form-msg" id="seruPostMsg"></p></div>'
      : '';
    el.innerHTML = '<div class="posts-box"><h3>' + esc(t('منشورات المحامي', d)) + '</h3>' + form +
      '<div id="seruPostList"><p class="small">' + esc(t('بيتم التحميل...', d)) + '</p></div></div>';

    var list = el.querySelector('#seruPostList');

    function loadComments(postId) {
      var box = list.querySelector('[data-comments="' + postId + '"]');
      if (!box) return;
      api('GET', '/rest/v1/post_comments?select=id,name,body,created_at&post_id=eq.' +
          encodeURIComponent(postId) + '&order=created_at.asc&limit=100', null, token, function (st, rows) {
        if (st !== 200 || !rows || !rows.length) { box.innerHTML = ''; return; }
        var h = '';
        for (var i = 0; i < rows.length; i++) {
          h += '<div class="comment"><b>' + esc(rows[i].name) + '</b> ' + esc(rows[i].body);
          if (editable) h += ' <button class="lnk" type="button" data-cdel="' + esc(rows[i].id) + '">' + esc(t('مسح', d)) + '</button>';
          h += '</div>';
        }
        box.innerHTML = h;
        if (editable) {
          var b2 = box.querySelectorAll('button[data-cdel]');
          for (var j = 0; j < b2.length; j++) {
            b2[j].onclick = function () {
              api('DELETE', '/rest/v1/post_comments?id=eq.' + encodeURIComponent(this.getAttribute('data-cdel')),
                  null, token, function () { loadComments(postId); });
            };
          }
        }
      });
    }

    function render(rows) {
      if (!rows || !rows.length) {
        list.innerHTML = '<p class="small">' + esc(t('مفيش منشورات لسه.', d)) + '</p>';
        return;
      }
      var h = '';
      for (var i = 0; i < rows.length; i++) {
        var p = rows[i];
        h += '<div class="post" data-post="' + esc(p.id) + '">' +
             '<h4>' + esc(p.title) + '</h4><p>' + esc(p.body) + '</p>' +
             '<span class="when">' + esc(String(p.created_at || '').slice(0, 10)) + '</span>' +
             (editable ? '<button class="btn btn-ghost btn-sm" type="button" data-del="' + esc(p.id) + '">' + esc(t('حذف', d)) + '</button>' : '') +
             '<div class="comments" data-comments="' + esc(p.id) + '"></div>' +
             '<div class="comment-form"><input type="text" data-cname="' + esc(p.id) + '" placeholder="' + esc(t('اسمك', d)) + '">' +
             '<input type="text" data-cbody="' + esc(p.id) + '" placeholder="' + esc(t('اكتب تعليق', d)) + '">' +
             '<button class="btn btn-ghost btn-sm" type="button" data-csend="' + esc(p.id) + '">' + esc(t('تعليق', d)) + '</button></div></div>';
      }
      list.innerHTML = h;
      for (var j = 0; j < rows.length; j++) loadComments(rows[j].id);
      if (editable) {
        var dels = list.querySelectorAll('button[data-del]');
        for (var k = 0; k < dels.length; k++) {
          dels[k].onclick = function () {
            api('DELETE', '/rest/v1/posts?id=eq.' + encodeURIComponent(this.getAttribute('data-del')), null, token, function () { load(); });
          };
        }
      }
      var sends = list.querySelectorAll('button[data-csend]');
      for (var s = 0; s < sends.length; s++) {
        sends[s].onclick = function () {
          var id = this.getAttribute('data-csend');
          var n = list.querySelector('[data-cname="' + id + '"]').value;
          var b = list.querySelector('[data-cbody="' + id + '"]').value;
          if (!n || !b) return;
          api('POST', '/rest/v1/rpc/add_comment', { p_post: id, p_name: n, p_body: b }, null, function (st) {
            if (st === 200) { list.querySelector('[data-cbody="' + id + '"]').value = ''; loadComments(id); }
          });
        };
      }
    }

    function load() {
      api('GET', '/rest/v1/posts?select=id,title,body,created_at,published&lawyer_id=eq.' +
          encodeURIComponent(lawyerId) + '&order=created_at.desc&limit=50', null, token, function (st, rows) {
        if (st === 200 && rows) render(rows);
        else list.innerHTML = '<p class="small">' + esc(t('تعذر تحميل المنشورات.', d)) + '</p>';
      });
    }

    if (editable) {
      el.querySelector('#seruPostSave').onclick = function () {
        var title = el.querySelector('#seruPostTitle').value;
        var body = el.querySelector('#seruPostBody').value;
        var msg = el.querySelector('#seruPostMsg');
        if (!title || !body) { msg.className = 'form-msg err'; msg.innerHTML = esc(t('العنوان والنص مطلوبين.', d)); return; }
        api('POST', '/rest/v1/posts', { lawyer_id: lawyerId, title: title, body: body, published: true }, token, function (st) {
          if (st === 201 || st === 200) {
            msg.className = 'form-msg ok'; msg.innerHTML = esc(t('تم النشر.', d));
            el.querySelector('#seruPostTitle').value = '';
            el.querySelector('#seruPostBody').value = '';
            load();
          } else {
            msg.className = 'form-msg err'; msg.innerHTML = esc(t('تعذر النشر.', d));
          }
        });
      };
    }

    load();
    return { reload: load };
  }

  window.SERU_POSTS = { mount: mount };
  function autoMount() {
  if (auto) {
      mount(auto, {
        lawyerId: auto.getAttribute('data-lawyer') || '',
        editable: auto.getAttribute('data-editable') === '1',
        token: (function () { try { return localStorage.getItem('seru_lawyer'); } catch (e) { return null; } })()
      });
    }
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
