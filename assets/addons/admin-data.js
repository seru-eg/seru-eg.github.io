/* SERU — admin data panel: counters, CSV export, full ZIP backup, backups list, phone notifications.
   ES5, no dependencies. Loaded on admin.html after app.js. */
(function () {
  'use strict';
  var CFG = window.SERU_CONFIG || {};
  var SB = CFG.supabaseUrl || CFG.supabase_url || '';
  var KEY = CFG.supabaseAnonKey || CFG.supabase_key || '';
  var SEEN_KEY = 'seru_admin_seen';
  var TICKETS = 'seru_tickets';
  var started = false;
  var builtLang = null;

  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function token() { try { return localStorage.getItem('fanar_admin'); } catch (e) { return null; } }
  function lang() { return document.documentElement.getAttribute('lang') || 'ar'; }
  function T(ar, en) {
    var l = lang();
    if (l === 'ar') return ar;
    if (l === 'en') return en;
    var d = (window.SERU_I18N && window.SERU_I18N.dict) || {};
    return d[ar] || en;
  }

  function api(method, path, body, cb) {
    var x = new XMLHttpRequest();
    x.open(method, SB + path, true);
    x.setRequestHeader('apikey', KEY);
    x.setRequestHeader('Authorization', 'Bearer ' + (token() || KEY));
    if (body !== null && body !== undefined) x.setRequestHeader('Content-Type', 'application/json');
    x.onreadystatechange = function () {
      if (x.readyState !== 4) return;
      var d = null;
      try { d = x.responseText ? JSON.parse(x.responseText) : null; } catch (e) { d = null; }
      cb(x.status, d);
    };
    x.send(body === null || body === undefined ? null : JSON.stringify(body));
  }

  /* ---------- CSV ---------- */
  function cell(v) {
    if (v === null || v === undefined) return '';
    if (typeof v === 'object') v = JSON.stringify(v);
    v = String(v);
    if (/[",\n\r]/.test(v)) v = '"' + v.replace(/"/g, '""') + '"';
    return v;
  }
  function toCsv(rows) {
    if (!rows || !rows.length) return '\uFEFF';
    var cols = [], i, j, k;
    for (i = 0; i < rows.length; i++) {
      for (k in rows[i]) { if (rows[i].hasOwnProperty(k) && cols.indexOf(k) < 0) cols.push(k); }
    }
    var out = [cols.join(',')];
    for (i = 0; i < rows.length; i++) {
      var line = [];
      for (j = 0; j < cols.length; j++) line.push(cell(rows[i][cols[j]]));
      out.push(line.join(','));
    }
    return '\uFEFF' + out.join('\r\n') + '\r\n';
  }
  function saveBlob(name, blob) {
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url; a.download = name;
    document.body.appendChild(a); a.click();
    setTimeout(function () { document.body.removeChild(a); URL.revokeObjectURL(url); }, 1500);
  }
  function textBlob(t) { return new Blob([t], { type: 'text/csv;charset=utf-8' }); }

  /* ---------- minimal ZIP (store, no compression) ---------- */
  var CRC_TABLE = (function () {
    var t = [], c, n, k;
    for (n = 0; n < 256; n++) {
      c = n;
      for (k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
      t[n] = c >>> 0;
    }
    return t;
  })();
  function crc32(bytes) {
    var c = 0xFFFFFFFF, i;
    for (i = 0; i < bytes.length; i++) c = CRC_TABLE[(c ^ bytes[i]) & 0xFF] ^ (c >>> 8);
    return (c ^ 0xFFFFFFFF) >>> 0;
  }
  function utf8(str) {
    var out = [], i, c;
    for (i = 0; i < str.length; i++) {
      c = str.charCodeAt(i);
      if (c < 0x80) out.push(c);
      else if (c < 0x800) out.push(0xC0 | (c >> 6), 0x80 | (c & 63));
      else if (c < 0xD800 || c >= 0xE000) out.push(0xE0 | (c >> 12), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
      else { i++; c = 0x10000 + (((c & 0x3FF) << 10) | (str.charCodeAt(i) & 0x3FF)); out.push(0xF0 | (c >> 18), 0x80 | ((c >> 12) & 63), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63)); }
    }
    return new Uint8Array(out);
  }
  function Zip() { this.files = []; }
  Zip.prototype.add = function (name, bytes) { this.files.push({ name: name, bytes: bytes }); };
  Zip.prototype.addText = function (name, text) { this.add(name, utf8(text)); };
  Zip.prototype.build = function () {
    var parts = [], central = [], offset = 0, i;
    function u16(v) { return [v & 255, (v >> 8) & 255]; }
    function u32(v) { return [v & 255, (v >> 8) & 255, (v >> 16) & 255, (v >>> 24) & 255]; }
    for (i = 0; i < this.files.length; i++) {
      var f = this.files[i], nameB = utf8(f.name), crc = crc32(f.bytes), size = f.bytes.length;
      var local = [].concat(u32(0x04034b50), u16(20), u16(0x0800), u16(0), u16(0), u16(0),
        u32(crc), u32(size), u32(size), u16(nameB.length), u16(0));
      parts.push(new Uint8Array(local), nameB, f.bytes);
      central.push([].concat(u32(0x02014b50), u16(20), u16(20), u16(0x0800), u16(0), u16(0), u16(0),
        u32(crc), u32(size), u32(size), u16(nameB.length), u16(0), u16(0), u16(0), u16(0),
        u32(0), u32(offset)));
      central[central.length - 1].nameBytes = nameB;
      offset += local.length + nameB.length + size;
    }
    var cenStart = offset, cenSize = 0, cenParts = [];
    for (i = 0; i < central.length; i++) {
      var h = new Uint8Array(central[i]);
      cenParts.push(h, central[i].nameBytes);
      cenSize += h.length + central[i].nameBytes.length;
    }
    var end = new Uint8Array([].concat(u32(0x06054b50), u16(0), u16(0), u16(this.files.length), u16(this.files.length),
      u32(cenSize), u32(cenStart), u16(0)));
    var all = parts.concat(cenParts).concat([end]);
    return new Blob(all, { type: 'application/zip' });
  };

  /* ---------- data helpers ---------- */
  var TABLES = [
    ['lawyers', 'المحامين'], ['requests', 'طلبات الجمهور'], ['appointments', 'المواعيد'],
    ['reviews', 'التقييمات'], ['contact_messages', 'رسايل التواصل'], ['posts', 'المنشورات'],
    ['doc_vault', 'خزنة المستندات'], ['evidence', 'الأدلة'], ['cases', 'القضايا'],
    ['threads', 'المحادثات'], ['case_docs', 'مستندات القضايا'], ['request_docs', 'مستندات الطلبات']
  ];

  function fetchTable(table, cb) {
    var rows = [], step = 1000;
    function page(from) {
      api('GET', '/rest/v1/' + table + '?select=*&order=created_at.desc&limit=' + step + '&offset=' + from, null, function (st, d) {
        if (st !== 200 || !d || !d.length) return cb(rows);
        rows = rows.concat(d);
        if (d.length < step || rows.length > 20000) return cb(rows);
        page(from + step);
      });
    }
    page(0);
  }

  function setMsg(text, kind) {
    var m = $('adMsg');
    if (!m) return;
    m.className = 'form-msg ' + (kind || '');
    m.innerHTML = esc(text);
  }

  /* ---------- export: CSV bundle ---------- */
  function exportCsvBundle() {
    setMsg(T('بيتم تجهيز ملفات CSV...', 'Preparing the CSV files...'));
    var zip = new Zip(), i = 0;
    (function next() {
      if (i >= TABLES.length) {
        zip.addText('README.txt', T('نسخة من بيانات سرو — تاريخ: ', 'SERU data export — ') + new Date().toISOString() +
          '\r\n' + T('كل ملف CSV بيفتح على Excel بالعربي مباشرة.', 'Each CSV opens directly in Excel.'));
        saveBlob('seru-data-' + stamp() + '.zip', zip.build());
        setMsg(T('تم تنزيل ملفات البيانات.', 'The data files were downloaded.'), 'ok');
        return;
      }
      var t = TABLES[i++];
      fetchTable(t[0], function (rows) {
        zip.addText(t[0] + '.csv', toCsv(rows));
        setMsg(T('بيتم تجهيز ', 'Preparing ') + t[1] + ' (' + i + '/' + TABLES.length + ')...');
        next();
      });
    })();
  }

  function stamp() {
    var d = new Date();
    function p(n) { return n < 10 ? '0' + n : '' + n; }
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
  }

  /* ---------- export: full ZIP with documents ---------- */
  var BUCKETS = ['lawyer-docs', 'lawyer-photos', 'case-docs', 'evidence', 'doc-vault'];

  function listBucket(bucket, cb) {
    api('POST', '/storage/v1/object/list/' + bucket, { prefix: '', limit: 1000, offset: 0, sortBy: { column: 'name', order: 'asc' } }, function (st, d) {
      if (st !== 200 || !d) return cb([]);
      cb(d.filter(function (o) { return o && o.name && o.id; }));
    });
  }
  function signUrl(bucket, path, cb) {
    api('POST', '/storage/v1/object/sign/' + bucket + '/' + path, { expiresIn: 900 }, function (st, d) {
      if (st !== 200 || !d || !d.signedURL) return cb(null);
      cb(SB + '/storage/v1' + d.signedURL);
    });
  }
  function getBytes(url, cb) {
    var x = new XMLHttpRequest();
    x.open('GET', url, true);
    x.responseType = 'arraybuffer';
    x.onreadystatechange = function () {
      if (x.readyState !== 4) return;
      cb(x.status === 200 ? new Uint8Array(x.response) : null);
    };
    x.send(null);
  }

  function exportFullZip() {
    var zip = new Zip(), ti = 0, files = [], fi = 0, total = 0;
    setMsg(T('بيتم تجهيز البيانات...', 'Preparing the data...'));
    function tablesNext() {
      if (ti >= TABLES.length) return collectFiles();
      var t = TABLES[ti++];
      fetchTable(t[0], function (rows) {
        zip.addText('data/' + t[0] + '.csv', toCsv(rows));
        setMsg(T('بيتم تجهيز البيانات: ', 'Preparing the data: ') + t[1] + ' (' + ti + '/' + TABLES.length + ')');
        tablesNext();
      });
    }
    function collectFiles() {
      api('POST', '/rest/v1/rpc/admin_messages', { p_limit: 5000 }, function (st, rows) {
        if (st === 200 && rows) zip.addText('data/messages.csv', toCsv(rows));
        var bi = 0;
        (function bucketNext() {
          if (bi >= BUCKETS.length) { total = files.length; downloadFiles(); return; }
          var b = BUCKETS[bi++];
          setMsg(T('بيتم جرد الملفات: ', 'Listing files: ') + b);
          listBucket(b, function (objs) {
            for (var i = 0; i < objs.length; i++) files.push({ bucket: b, path: objs[i].name });
            bucketNext();
          });
        })();
      });
    }
    function downloadFiles() {
      if (fi >= files.length) return finish();
      var f = files[fi++];
      setMsg(T('بيتم تنزيل الملفات: ', 'Downloading files: ') + fi + ' / ' + total);
      signUrl(f.bucket, f.path, function (url) {
        if (!url) return downloadFiles();
        getBytes(url, function (bytes) {
          if (bytes) zip.add(f.bucket + '/' + f.path, bytes);
          downloadFiles();
        });
      });
    }
    function finish() {
      zip.addText('README.txt',
        T('نسخة كاملة من بيانات سرو وملفاتها. تاريخ: ', 'Full SERU backup with files. ') + new Date().toISOString() +
        '\r\n' + T('مجلد data فيه كل جدول بصيغة CSV. المجلدات التانية فيها الصور والمستندات زي ما هي.',
                   'The data folder holds one CSV per table. The other folders hold the images and documents as stored.'));
      saveBlob('seru-backup-' + stamp() + '.zip', zip.build());
      setMsg(T('تم تنزيل النسخة الكاملة (', 'Full backup downloaded (') + zip.files.length + T(' ملف).', ' files).'), 'ok');
    }
    tablesNext();
  }

  /* ---------- counters ---------- */
  function seen() {
    try { return localStorage.getItem(SEEN_KEY) || ''; } catch (e) { return ''; }
  }
  function markSeen() {
    try { localStorage.setItem(SEEN_KEY, new Date().toISOString()); } catch (e) {}
  }

  function renderStats() {
    var since = seen();
    api('POST', '/rest/v1/rpc/admin_stats', { p_since: since || null }, function (st, d) {
      var box = $('adStats');
      if (!box) return;
      if (st !== 200 || !d) { box.innerHTML = '<p class="small">' + esc(T('تعذر تحميل العدادات.', 'Could not load the counters.')) + '</p>'; return; }
      function card(label, total, neu) {
        return '<div class="ad-card"><b>' + (neu > 0 ? neu : 0) + '</b><span>' + esc(label) + '</span>' +
          '<i>' + esc(T('الإجمالي ', 'total ') ) + total + '</i></div>';
      }
      var html = '';
      html += card(T('محامين جدد', 'new lawyers'), d.lawyers_total, d.lawyers_new);
      html += card(T('طلبات جديدة', 'new requests'), d.requests_total, d.requests_new);
      html += card(T('مواعيد جديدة', 'new appointments'), d.appointments_total, d.appointments_new);
      html += card(T('رسايل جديدة', 'new messages'), d.messages_total, d.messages_new);
      html += card(T('تقييمات جديدة', 'new ratings'), d.reviews_total, d.reviews_new);
      html += card(T('رسايل تواصل', 'contact messages'), d.contact_total, d.contact_new);
      html += card(T('مستندات جديدة', 'new documents'), d.docs_total, d.docs_new);
      html += card(T('أدلة جديدة', 'new evidence'), d.evidence_total, d.evidence_new);
      box.innerHTML = html +
        '<p class="small ad-note">' + esc(T('الأرقام الكبيرة = الجديد من آخر زيارة ليك. ', 'Big numbers = new since your last visit. ')) +
        (since ? esc(T('آخر زيارة: ', 'Last visit: ') + since.slice(0, 16).replace('T', ' ')) : esc(T('دي أول زيارة.', 'This is your first visit.'))) +
        ' · ' + esc(T('ملفات بانتظار المراجعة: ', 'Pending profiles: ')) + (d.lawyers_pending || 0) +
        (d.backup_last ? ' · ' + esc(T('آخر نسخة احتياطية: ', 'Last backup: ') + String(d.backup_last).slice(0, 16).replace('T', ' ')) : '') + '</p>';
    });
  }

  /* ---------- backups ---------- */
  function renderBackups() {
    var box = $('adBackups');
    if (!box) return;
    api('POST', '/rest/v1/rpc/admin_backups', {}, function (st, rows) {
      if (st !== 200 || !rows || !rows.length) {
        box.innerHTML = '<p class="small">' + esc(T('مفيش نسخ محفوظة لسه. اضغط «اعمل نسخة الآن».', 'No saved copies yet. Press "Back up now".')) + '</p>';
        return;
      }
      var h = '<ul class="ad-list">';
      for (var i = 0; i < rows.length; i++) {
        var r = rows[i];
        h += '<li><span>' + esc(String(r.created_at).slice(0, 16).replace('T', ' ')) +
          ' · ' + esc(r.kind === 'auto' ? T('تلقائية', 'automatic') : T('يدوية', 'manual')) +
          ' · ' + Math.round((r.bytes || 0) / 1024) + ' KB</span>' +
          '<button class="btn btn-ghost btn-sm" type="button" data-bk="' + r.id + '">' + esc(T('نزّل', 'Download')) + '</button></li>';
      }
      box.innerHTML = h + '</ul>';
      var btns = box.querySelectorAll('button[data-bk]');
      for (var j = 0; j < btns.length; j++) {
        btns[j].onclick = function () {
          var id = this.getAttribute('data-bk');
          setMsg(T('بيتم تجهيز النسخة...', 'Preparing the copy...'));
          api('POST', '/rest/v1/rpc/admin_backup_get', { p_id: Number(id) }, function (s2, payload) {
            if (s2 !== 200 || !payload) { setMsg(T('تعذر تحميل النسخة.', 'Could not load the copy.'), 'err'); return; }
            var zip = new Zip();
            for (var k in payload) {
              if (payload.hasOwnProperty(k) && payload[k] instanceof Array) zip.addText(k + '.csv', toCsv(payload[k]));
            }
            zip.addText('backup.json', JSON.stringify(payload, null, 1));
            saveBlob('seru-backup-' + id + '.zip', zip.build());
            setMsg(T('تم تنزيل النسخة.', 'Copy downloaded.'), 'ok');
          });
        };
      }
    });
  }

  /* ---------- notifications ---------- */
  function renderNotify() {
    var box = $('adNotify');
    if (!box) return;
    api('POST', '/rest/v1/rpc/admin_ntfy', {}, function (st, d) {
      if (st !== 200 || !d) { box.innerHTML = '<p class="small">' + esc(T('تعذر تحميل إعدادات الإشعارات.', 'Could not load the notification settings.')) + '</p>'; return; }
      box.innerHTML =
        '<p class="small">' + esc(T('الإشعارات بتروح على موبايلك انت بس، عن طريق تطبيق مجاني اسمه ntfy. مفيش رسايل ولا إيميلات لأي حد تاني.',
                                     'Notifications go to your phone only, through a free app called ntfy. No messages or emails go to anyone else.')) + '</p>' +
        '<div class="ad-topic"><code id="adTopic">' + esc(d.topic) + '</code>' +
        '<button class="btn btn-ghost btn-sm" type="button" id="adCopy">' + esc(T('انسخ', 'Copy')) + '</button></div>' +
        '<ol class="ad-steps">' +
        '<li>' + esc(T('نزّل تطبيق ntfy من Google Play أو App Store (مجاني).', 'Install the ntfy app from Google Play or the App Store (free).')) + '</li>' +
        '<li>' + esc(T('افتح التطبيق، اضغط علامة +، وفي خانة «Topic» الصق الكود اللي فوق بالظبط.', 'Open the app, press +, and paste the code above into the "Topic" field.')) + '</li>' +
        '<li>' + esc(T('اضغط Subscribe. خلاص — أي حدث جديد هيوصلك إشعار على الموبايل في ثانية.', 'Press Subscribe. From then on every new event reaches your phone in a second.')) + '</li>' +
        '</ol>' +
        '<button class="btn btn-gold btn-sm" type="button" id="adTest">' + esc(T('ابعت إشعار تجربة', 'Send a test notification')) + '</button>';
      var cp = $('adCopy');
      if (cp) cp.onclick = function () {
        var t = d.topic, ok = false;
        try {
          var ta = document.createElement('textarea');
          ta.value = t; document.body.appendChild(ta); ta.select();
          ok = document.execCommand('copy'); document.body.removeChild(ta);
        } catch (e) {}
        cp.innerHTML = ok ? T('اتنسخ', 'Copied') : T('اختار الكود وانسه', 'Select the code and copy it');
      };
      var tb = $('adTest');
      if (tb) tb.onclick = function () {
        tb.disabled = true;
        api('POST', '/rest/v1/rpc/admin_test_notify', {}, function (s2) {
          tb.disabled = false;
          setMsg(s2 === 200 ? T('اتبعت إشعار تجربة. لو مش وصلك، راجع الكود في التطبيق.', 'Test notification sent. If it does not arrive, check the code in the app.')
                            : T('تعذر إرسال الإشعار.', 'Could not send the notification.'), s2 === 200 ? 'ok' : 'err');
        });
      };
    });
  }

  /* ---------- panel ---------- */
  function css() {
    if ($('adStyle')) return;
    var s = document.createElement('style');
    s.id = 'adStyle';
    s.appendChild(document.createTextNode(
      '.ad-panel{background:#fff;border:1px solid #E2DACB;padding:16px;margin:0 0 18px}' +
      '.ad-panel h3{margin:0 0 10px;font-size:1.05em;color:#061422}' +
      '.ad-grid{display:block;overflow:hidden;margin:0 -6px}' +
      '.ad-card{float:right;width:23%;margin:0 1% 10px;background:#F8F5EE;border:1px solid #E2DACB;padding:10px;text-align:center}' +
      'html[dir="ltr"] .ad-card{float:left}' +
      '.ad-card b{display:block;font-size:1.5em;color:#8A6B2F}' +
      '.ad-card span{display:block;font-size:.85em;color:#0B2438}' +
      '.ad-card i{display:block;font-size:.75em;color:#6B7B8C;font-style:normal;margin-top:2px}' +
      '.ad-note{clear:both;margin:8px 0 0}' +
      '.ad-actions{margin:12px 0 0}' +
      '.ad-actions .btn{margin:0 0 8px 8px}' +
      '.ad-topic{background:#061422;color:#C8A45C;padding:10px;font-family:monospace;font-size:.95em;word-break:break-all;margin:8px 0}' +
      '.ad-topic code{color:#F8F5EE;margin-left:8px}' +
      '.ad-steps{margin:8px 18px 12px 0;padding:0}' +
      'html[dir="ltr"] .ad-steps{margin:8px 0 12px 18px}' +
      '.ad-steps li{margin:0 0 6px;font-size:.92em;line-height:1.6}' +
      '.ad-list{list-style:none;margin:0;padding:0}' +
      '.ad-list li{display:block;border-bottom:1px solid #EEE7DA;padding:8px 0;font-size:.9em}' +
      '.ad-list li .btn{float:left}' +
      'html[dir="ltr"] .ad-list li .btn{float:right}' +
      '@media (max-width:640px){.ad-card{width:48%}}'
    ));
    document.getElementsByTagName('head')[0].appendChild(s);
  }

  function build() {
    var panel = $('panelBox');
    if (!panel || panel.getAttribute('data-ad') === '1') return;
    panel.setAttribute('data-ad', '1');
    builtLang = document.documentElement.getAttribute('lang') || 'ar';
    css();
    var holder = document.createElement('div');
    holder.id = 'adHolder';
    holder.innerHTML =
      '<div class="ad-panel"><h3>' + esc(T('الجديد من آخر زيارة', 'New since your last visit')) + '</h3>' +
      '<div class="ad-grid" id="adStats"><p class="small">' + esc(T('بيتم التحميل...', 'Loading...')) + '</p></div>' +
      '<div class="ad-actions">' +
      '<button class="btn btn-dark btn-sm" type="button" id="adCsv">' + esc(T('نزّل البيانات (CSV)', 'Download the data (CSV)')) + '</button>' +
      '<button class="btn btn-dark btn-sm" type="button" id="adZip">' + esc(T('نزّل نسخة كاملة (ZIP)', 'Download a full copy (ZIP)')) + '</button>' +
      '<button class="btn btn-ghost btn-sm" type="button" id="adSeen">' + esc(T('اعتبر اللي وصل مقروء', 'Mark everything as seen')) + '</button>' +
      '</div>' +
      '<ol class="ad-steps">' +
      '<li>' + esc(T('اضغط «نزّل نسخة كاملة (ZIP)».', 'Press "Download a full copy (ZIP)".')) + '</li>' +
      '<li>' + esc(T('استنى لحد ما الرسالة تقول «تم التنزيل». الملف بينزل في مجلد التنزيلات باسم يبدأ بـseru-backup.',
                      'Wait until the message says it is downloaded. The file lands in your Downloads folder, named seru-backup...')) + '</li>' +
      '<li>' + esc(T('افتح الملف بأي برنامج فك ضغط. جواه مجلد data فيه ملف CSV لكل جدول بيفتح على Excel بالعربي، ومجلدات فيها الصور والمستندات.',
                      'Open it with any unzip program. Inside, the data folder has one CSV per table that opens in Excel, plus folders with the images and documents.')) + '</li>' +
      '<li>' + esc(T('خزّن النسخة على جهازك أو على Drive. النسخة دي ملكك ومش محتاجة أي خدمة مدفوعة.',
                      'Keep the copy on your device or on Drive. It is yours and needs no paid service.')) + '</li>' +
      '</ol><p class="form-msg" id="adMsg"></p></div>' +
      '<div class="ad-panel"><h3>' + esc(T('إشعارات الموبايل', 'Phone notifications')) + '</h3><div id="adNotify"><p class="small">' +
      esc(T('بيتم التحميل...', 'Loading...')) + '</p></div></div>' +
      '<div class="ad-panel"><h3>' + esc(T('النسخ الاحتياطية', 'Backups')) + '</h3>' +
      '<p class="small">' + esc(T('نسخة تلقائية كل يوم اثنين الساعة 5 الفجر بتوقيت القاهرة. النسخ بتتحفظ هنا وتقدر تنزّلها في أي وقت.',
                                   'An automatic copy every Monday at 5am Cairo time. Copies are kept here and you can download them any time.')) + '</p>' +
      '<div id="adBackups"><p class="small">' + esc(T('بيتم التحميل...', 'Loading...')) + '</p></div>' +
      '<div class="ad-actions"><button class="btn btn-gold btn-sm" type="button" id="adBkNow">' +
      esc(T('اعمل نسخة الآن', 'Back up now')) + '</button></div></div>';
    panel.insertBefore(holder, panel.firstChild);

    $('adCsv').onclick = exportCsvBundle;
    $('adZip').onclick = exportFullZip;
    $('adSeen').onclick = function () { markSeen(); renderStats(); setMsg(T('تم. العدادات هتبدأ من دلوقتي.', 'Done. Counters restart from now.'), 'ok'); };
    $('adBkNow').onclick = function () {
      var b = this; b.disabled = true;
      setMsg(T('بيتم عمل نسخة...', 'Taking a copy...'));
      api('POST', '/rest/v1/rpc/admin_backup_now', {}, function (st) {
        b.disabled = false;
        setMsg(st === 200 ? T('اتعملت نسخة جديدة.', 'A new copy was taken.') : T('تعذر عمل النسخة.', 'Could not take the copy.'), st === 200 ? 'ok' : 'err');
        renderBackups(); renderStats();
      });
    };

    renderStats();
    renderNotify();
    renderBackups();
    markSeen();
  }

  function ready() {
    var l = document.documentElement.getAttribute('lang') || 'ar';
    if (l === 'ar' || l === 'en') return true;
    return !!(window.SERU_I18N && window.SERU_I18N.dict);
  }

  function tick() {
    if (!token()) return;
    if (!ready()) return;
    var panel = $('panelBox');
    if (panel && panel.style.display !== 'none') {
      if (started && builtLang === (document.documentElement.getAttribute('lang') || 'ar')) return;
      if (started) {
        started = false;
        var oldHolder = $('adHolder');
        if (oldHolder && oldHolder.parentNode) oldHolder.parentNode.removeChild(oldHolder);
        panel.removeAttribute('data-ad');
      }
      started = true;
      build();
    }
  }

  document.addEventListener('seru:dict', function () {
    started = false;
    var h = document.getElementById('adHolder');
    if (h && h.parentNode) h.parentNode.removeChild(h);
    var p = document.getElementById('panelBox');
    if (p) p.removeAttribute('data-ad');
    tick();
  });

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setInterval(tick, 700); });
  else setInterval(tick, 700);
})();
