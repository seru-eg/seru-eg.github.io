/* ===========================================================
   SERU — client document vault (page 6)
   Hash is computed in the browser; the file is shared with a
   short code. No libraries.
   =========================================================== */
(function () {
  'use strict';
  var A = window.SERU_ADD;
  var LOCAL = 'seru_vault_local';
  var AB = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';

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

  function rnd(n) {
    var s = '', i;
    for (i = 0; i < n; i++) s += AB.charAt(Math.floor(Math.random() * AB.length)).toLowerCase();
    return s;
  }
  function makeCode() {
    var s = '', i;
    for (i = 0; i < 8; i++) s += AB.charAt(Math.floor(Math.random() * AB.length));
    return s;
  }
  function pretty(code) { return code ? code.slice(0, 4) + '-' + code.slice(4) : ''; }
  function normCode(c) { return String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); }

  function localList() { return A.readJSON(LOCAL, []); }
  function localSave(rec) {
    var l = localList();
    l.unshift(rec);
    if (l.length > 30) l = l.slice(0, 30);
    A.writeJSON(LOCAL, l);
  }
  function localFind(code) {
    var l = localList(), i;
    for (i = 0; i < l.length; i++) if (l[i].code === code) return l[i];
    return null;
  }

  function steps(n) {
    var box = A.$('vSteps');
    if (!box) return;
    var li = box.getElementsByTagName('li'), i;
    for (i = 0; i < li.length; i++) li[i].className = i < n ? 'done' : '';
  }
  function prog(p) {
    var w = A.$('vProgWrap'), b = A.$('vProg');
    if (!w || !b) return;
    if (p === null) { w.style.display = 'none'; b.style.width = '0'; return; }
    w.style.display = 'block';
    b.style.width = Math.round(p * 100) + '%';
  }

  var busy = false;

  function start(file, name) {
    var m = A.$('vMsg'), out = A.$('vResult');
    if (!file || busy) return;
    busy = true;
    var noteEl = A.$('vNote');
    var note = noteEl ? String(noteEl.value || '').slice(0, 140) : '';
    var size = file.size || 0;
    var mime = file.type || '';
    var btn = A.$('vGo');
    if (btn) { btn.disabled = true; }
    hideMsg(m);
    if (out) out.innerHTML = '';
    prog(0);
    steps(0);

    A.hashFile(file, function (p) { prog(p * 0.9); }, function (err, hash) {
      if (err || !hash) {
        prog(null);
        busy = false;
        if (btn) btn.disabled = false;
        msg(m, 'err', T('تعذر قراءة الملف. جرّب ملف تاني أو متصفح تاني.', 'The file could not be read. Try another file or another browser.'));
        return;
      }
      steps(2);
      prog(0.95);
      var fallback = function () {
        var code = makeCode();
        var rec = { code: code, name: name, hash: hash, size: size, mime: mime, note: note, at: new Date().getTime(), mode: 'local' };
        localSave(rec);
        prog(null);
        steps(4);
        done(rec, true);
      };
      if (!A.configured) { fallback(); return; }
      var ext = (name.split('.').pop() || '').toLowerCase().replace(/[^a-z0-9]/g, '');
      if (!ext || ext.length > 5) ext = 'bin';
      var path = rnd(24) + '/' + rnd(10) + '.' + ext;
      var x = new XMLHttpRequest();
      x.open('POST', A.SB + '/storage/v1/object/doc-vault/' + path, true);
      x.setRequestHeader('apikey', A.KEY);
      x.setRequestHeader('Authorization', 'Bearer ' + A.KEY);
      x.setRequestHeader('Content-Type', mime || 'application/octet-stream');
      x.setRequestHeader('x-upsert', 'false');
      x.onreadystatechange = function () {
        if (x.readyState !== 4) return;
        if (x.status < 200 || x.status >= 300) { fallback(); return; }
        steps(3);
        A.api('POST', '/rest/v1/rpc/vault_share', {
          p_name: name, p_hash: hash, p_size: size, p_mime: mime, p_path: path, p_note: note
        }, function (st, d) {
          if (st === 200 && d) {
            var code = normCode(typeof d === 'string' ? d : (d.code || ''));
            var rec = { code: code, name: name, hash: hash, size: size, mime: mime, note: note, at: new Date().getTime(), path: path, mode: 'cloud' };
            prog(null);
            steps(4);
            done(rec, false);
          } else {
            fallback();
          }
        });
      };
      x.send(file);
    });
  }

  function done(rec, local) {
    var m = A.$('vMsg'), out = A.$('vResult');
    busy = false;
    var btn = A.$('vGo');
    if (btn) btn.disabled = false;
    hideMsg(m);
    var h = '';
    h += '<div class="add-code-box">';
    h += '<span class="lbl">' + T('كود المشاركة', 'Share code') + '</span>';
    h += '<b class="add-code">' + A.esc(pretty(rec.code)) + '</b>';
    h += '<span class="small">' + T('ابعت الكود ده للمحامي، وهو بيفتح المستند من صفحة الصندوق.', 'Send this code to the lawyer; they open the document from the vault page.') + '</span>';
    h += '</div>';
    h += '<ul class="add-kv">';
    h += '<li><b>' + T('الملف', 'File') + ':</b> ' + A.esc(rec.name) + '</li>';
    h += '<li><b>' + T('الحجم', 'Size') + ':</b> ' + A.ltr(A.fmtBytes(rec.size)) + '</li>';
    h += '<li><b>' + T('البصمة SHA-256', 'SHA-256 fingerprint') + ':</b><span class="add-hash">' + A.esc(rec.hash) + '</span></li>';
    h += '</ul>';
    h += '<p class="add-mt">';
    h += '<button class="btn btn-gold btn-sm" type="button" id="vCopyCode">' + T('انسخ الكود', 'Copy the code') + '</button> ';
    h += '<button class="btn btn-ghost btn-sm" type="button" id="vCopyMsg">' + T('انسخ رسالة جاهزة', 'Copy a ready message') + '</button>';
    h += '</p>';
    if (local) {
      h += '<div class="add-msg on info">' + T('المشاركة بين الأجهزة مش مفعّلة على النسخة دي، فالكود بيفتح على المتصفح ده بس. البصمة اتحسبت على جهازك فعلًا.', 'Cross-device sharing is not enabled on this copy, so the code opens in this browser only. The fingerprint was computed on your device.') + '</div>';
    } else {
      h += '<div class="add-msg on ok">' + T('المستند اتحفظ، والكود شغال من أي جهاز.', 'The document is stored and the code works from any device.') + '</div>';
    }
    out.innerHTML = h;
    A.relang();
    var cc = A.$('vCopyCode'), cm = A.$('vCopyMsg');
    if (cc) cc.onclick = function () {
      A.copyText(pretty(rec.code), function (ok) {
        A.toast(ok ? T('اتنسخ الكود', 'Code copied') : pretty(rec.code));
      });
    };
    if (cm) cm.onclick = function () {
      var line = A.isAr()
        ? 'السلام عليكم، ده كود مستند قانوني على سرو: ' + pretty(rec.code) + '\nالبصمة SHA-256: ' + rec.hash + '\nافتح من: ' + location.href.split('#')[0].split('?')[0]
        : 'Hello, this is the code for a legal document on SERU: ' + pretty(rec.code) + '\nSHA-256: ' + rec.hash + '\nOpen: ' + location.href.split('#')[0].split('?')[0];
      A.copyText(line, function (ok) { A.toast(ok ? T('اتنسخت الرسالة', 'Message copied') : T('مقدرتش أنسخ', 'Could not copy')); });
    };
    demoCode = rec.code;
    myDocs();
  }

  function openByCode() {
    var inp = A.$('vCode'), m = A.$('vOpenMsg'), out = A.$('vOpenOut');
    var code = normCode(inp ? inp.value : '');
    if (code.length < 6) {
      msg(m, 'err', T('اكتب الكود كامل (٨ حروف وأرقام).', 'Type the full code (8 letters and digits).'));
      return;
    }
    hideMsg(m);
    if (out) out.innerHTML = '';
    var showLocal = function () {
      var rec = localFind(code);
      if (!rec) {
        msg(m, 'err', T('مفيش مستند بالكود ده. راجع الكود مع اللي بعتهولك.', 'No document with this code. Check the code with whoever sent it.'));
        return;
      }
      renderOpen(rec, true);
    };
    if (!A.configured) { showLocal(); return; }
    A.api('POST', '/rest/v1/rpc/vault_open', { p_code: code }, function (st, d) {
      if (st === 200 && d && d.length) {
        var r = d[0];
        renderOpen({
          name: r.name, hash: r.hash, size: r.size_bytes, mime: r.mime,
          note: r.note, at: r.created_at, path: r.path, mode: 'cloud'
        }, false);
      } else {
        showLocal();
      }
    });
  }

  function whenText(at) {
    if (!at) return '';
    if (typeof at === 'number') {
      try { return A.fmtDate(new Date(at).toISOString()); } catch (e) { return ''; }
    }
    return A.fmtDate(String(at));
  }

  function renderOpen(rec, local) {
    var out = A.$('vOpenOut'), m = A.$('vOpenMsg');
    hideMsg(m);
    var url = rec.path ? A.SB + '/storage/v1/object/public/doc-vault/' + rec.path : '';
    var h = '<div class="add-panel" style="border-top-color:#0A1E33">';
    h += '<h3 style="margin-top:0">' + A.esc(rec.name) + '</h3>';
    h += '<ul class="add-kv">';
    h += '<li><b>' + T('الحجم', 'Size') + ':</b> ' + A.ltr(A.fmtBytes(rec.size)) + '</li>';
    h += '<li><b>' + T('تاريخ الرفع', 'Uploaded') + ':</b> ' + A.ltr(whenText(rec.at)) + '</li>';
    if (rec.note) h += '<li><b>' + T('ملاحظة', 'Note') + ':</b> ' + A.esc(rec.note) + '</li>';
    h += '<li><b>' + T('البصمة SHA-256', 'SHA-256 fingerprint') + ':</b><span class="add-hash">' + A.esc(rec.hash) + '</span></li>';
    h += '</ul>';
    if (url) {
      h += '<a class="btn btn-gold btn-block" href="' + A.esc(url) + '" target="_blank" rel="noopener">' + T('نزّل المستند', 'Download the document') + '</a>';
    } else if (local) {
      h += '<div class="add-msg on info" style="display:block">' + T('النسخة دي محفوظة على المتصفح اللي رفعها. نزّل الملف من الجهاز اللي رفعه.', 'This copy is stored in the browser that uploaded it. Download the file from that device.') + '</div>';
    }
    h += '<p class="small add-mt">' + T('بعد التنزيل، ارفع الملف في «تحقّق من بصمة ملف» وقارن البصمة. لو مطابقة، الملف ما اتغيرش.', 'After downloading, check the file fingerprint and compare. If they match, the file has not changed.') + '</p>';
    h += '</div>';
    out.innerHTML = h;
    A.relang();
  }

  function checkFile() {
    var inp = A.$('vCheckFile'), m = A.$('vCheckMsg');
    var f = inp && inp.files ? inp.files[0] : null;
    if (!f) return;
    var want = normCode((A.$('vCode') && A.$('vCode').value) || '');
    msg(m, 'info', T('بيتحسب...', 'Calculating...'));
    A.hashFile(f, null, function (err, hash) {
      if (err) { msg(m, 'err', T('تعذر قراءة الملف.', 'The file could not be read.')); return; }
      var h = '<b>' + T('بصمة الملف', 'File fingerprint') + ':</b><span class="add-hash">' + A.esc(hash) + '</span>';
      if (want) {
        A.api('POST', '/rest/v1/rpc/vault_open', { p_code: want }, function (st, d) {
          var ref = (st === 200 && d && d.length) ? d[0].hash : (localFind(want) || {}).hash;
          if (!ref) {
            msg(m, 'err', T('مفيش بصمة مسجلة بالكود ده.', 'No fingerprint is recorded under that code.'));
            return;
          }
          var same = String(ref).toLowerCase() === hash.toLowerCase();
          h += '<p class="add-mt">' + (same
            ? '<span class="add-badge add-badge-ok">' + T('مطابقة', 'Match') + '</span> ' + T('الملف زي ما اترفع بالظبط.', 'The file is exactly as uploaded.')
            : '<span class="add-badge add-badge-err">' + T('مش مطابقة', 'No match') + '</span> ' + T('الملف مختلف عن اللي اتسجل بالكود ده.', 'This file differs from the one recorded under this code.')) + '</p>';
          msg(m, same ? 'ok' : 'err', h);
        });
      } else {
        msg(m, 'info', h + '<p class="add-mt">' + T('لو عندك كود، اكتبه فوق الأول عشان نقارن.', 'If you have a code, type it above first so we can compare.') + '</p>');
      }
    });
  }

  function myDocs() {
    var box = A.$('vMyDocs');
    if (!box) return;
    var l = localList();
    if (!l.length) { box.innerHTML = ''; return; }
    var h = '<h3>' + T('مستندات شاركتها من الجهاز ده', 'Documents you shared from this device') + '</h3><ul class="add-kv">';
    for (var i = 0; i < l.length && i < 8; i++) {
      h += '<li><b class="add-mono">' + A.esc(pretty(l[i].code)) + '</b> ' + A.esc(l[i].name) +
        '<br><span class="small">' + A.ltr(A.fmtDate(new Date(l[i].at).toISOString())) + ' · ' + A.ltr(A.fmtBytes(l[i].size)) + '</span></li>';
    }
    h += '</ul>';
    box.innerHTML = h;
    A.relang();
  }

  var demoCode = '';

  function demo() {
    var text = 'نموذج تجريبي — مش مستند حقيقي.\nSERU document vault demo.\n';
    var blob;
    try { blob = new File([text], 'مستند-تجربة.txt', { type: 'text/plain' }); } catch (e) {
      blob = new Blob([text], { type: 'text/plain' });
    }
    start(blob, 'مستند-تجربة.txt');
  }

  A.onReady(function () {
    if (!A.$('vGo')) return;
    A.track('/vault.html');
    steps(0);
    var go = A.$('vGo'), fi = A.$('vFile');
    go.onclick = function () {
      var f = fi && fi.files ? fi.files[0] : null;
      if (!f) {
        msg(A.$('vMsg'), 'err', T('اختار ملف الأول.', 'Choose a file first.'));
        return;
      }
      start(f, f.name);
    };
    if (fi) fi.onchange = function () {
      hideMsg(A.$('vMsg'));
      var nm = A.$('vFileName');
      var f = fi.files ? fi.files[0] : null;
      if (nm) {
        nm.innerHTML = f ? A.esc(f.name) + ' · ' + A.ltr(A.fmtBytes(f.size)) : '<span data-ar="مفيش ملف مختار" data-en="No file chosen">مفيش ملف مختار</span>';
        nm.className = 'add-filename' + (f ? ' has' : '');
        A.relang();
      }
    };
    A.$('vOpen').onclick = openByCode;
    if (A.$('vCode')) {
      A.$('vCode').onkeydown = function (e) { if ((e.keyCode || 0) === 13) openByCode(); };
    }
    if (A.$('vCheckFile')) A.$('vCheckFile').onchange = checkFile;
    myDocs();
    if (A.qs('demo') === '1') {
      demo();
      if (A.qs('open') === '1') {
        setTimeout(function () {
          if (demoCode && A.$('vCode')) { A.$('vCode').value = pretty(demoCode); openByCode(); }
        }, 400);
      }
    }
    if (A.qs('code')) {
      if (A.$('vCode')) A.$('vCode').value = A.qs('code');
      openByCode();
    }
    var sel = A.$('langSel');
    if (sel && sel.addEventListener) sel.addEventListener('change', function () { setTimeout(myDocs, 60); });
  });
})();
