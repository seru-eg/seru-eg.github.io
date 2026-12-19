/* ===========================================================
   SERU — shared helpers for the add-on pages
   Plain ES5, no libraries, no CDN. Works with assets/config.js,
   assets/i18n.js and assets/app.js loaded as usual.
   =========================================================== */
(function () {
  'use strict';

  var CFG = window.SERU_CONFIG || {};
  var SB = CFG.supabaseUrl || '';
  var KEY = CFG.supabaseKey || '';
  var configured = SB.indexOf('http') === 0 && KEY.length > 20;

  var SPECS = [
    ['contracts', 'توكيلات وعقود', 'Powers of attorney and contracts'],
    ['family', 'أحوال شخصية وأسرة', 'Family and personal status'],
    ['labor', 'قانون العمل', 'Labour law'],
    ['property', 'عقاري وإيجارات', 'Property and rent'],
    ['corporate', 'شركات وتجاري', 'Companies and commercial'],
    ['criminal', 'جنائي', 'Criminal'],
    ['admin', 'إداري وتعويضات', 'Administrative and compensation'],
    ['tax', 'ضرائب وتأمينات', 'Tax and social insurance'],
    ['compensation', 'تعويضات وحوادث', 'Compensation and accidents'],
    ['ip', 'ملكية فكرية وعلامات تجارية', 'Intellectual property and trademarks'],
    ['enforcement', 'تنفيذ أحكام وتحكيم', 'Enforcement and arbitration'],
    ['immigration', 'هجرة وتأشيرات', 'Immigration and visas'],
    ['cyber', 'جرائم إلكترونية وحماية مستهلك', 'Cybercrime and consumer protection'],
    ['maritime', 'قانون بحري', 'Maritime law']
  ];

  function $(id) { return document.getElementById(id); }

  function esc(s) {
    if (s === null || s === undefined) return '';
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function api(method, path, body, cb, token) {
    var x = new XMLHttpRequest();
    x.open(method, SB + path, true);
    x.setRequestHeader('apikey', KEY);
    x.setRequestHeader('Authorization', 'Bearer ' + (token || KEY));
    if (body !== null && body !== undefined) x.setRequestHeader('Content-Type', 'application/json');
    x.onreadystatechange = function () {
      if (x.readyState !== 4) return;
      var data = null;
      try { data = x.responseText ? JSON.parse(x.responseText) : null; } catch (e) { data = null; }
      cb(x.status, data, x.responseText);
    };
    x.send(body === null || body === undefined ? null : JSON.stringify(body));
  }

  /* ---------- language ---------- */
  function lang() {
    var l = 'ar';
    try { l = localStorage.getItem('seru_lang') || 'ar'; } catch (e) {}
    if (!l) l = 'ar';
    return l;
  }
  function isAr() { return lang() === 'ar'; }

  /* re-apply the site translator to freshly rendered nodes (data-ar / data-en) */
  function relang() {
    var code = lang();
    if (!window.SERU_I18N) return;
    window.SERU_I18N.load(code, function (dict) {
      window.SERU_I18N.apply(code, dict || {});
    });
  }

  /* ---------- storage ---------- */
  function readJSON(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      if (!raw) return fallback;
      var v = JSON.parse(raw);
      return v === null || v === undefined ? fallback : v;
    } catch (e) { return fallback; }
  }
  function writeJSON(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); return true; } catch (e) { return false; }
  }
  function readRaw(key) { try { return localStorage.getItem(key); } catch (e) { return null; } }
  function writeRaw(key, val) { try { localStorage.setItem(key, val); return true; } catch (e) { return false; } }
  function dropRaw(key) { try { localStorage.removeItem(key); } catch (e) {} }

  /* ---------- formatting ---------- */
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function todayISO(d) {
    d = d || new Date();
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }
  function fmtDate(iso) {
    if (!iso) return '';
    var s = String(iso).slice(0, 10);
    var p = s.split('-');
    if (p.length !== 3) return s;
    return p[2] + '/' + p[1] + '/' + p[0];
  }
  function fmtBytes(n) {
    n = Number(n) || 0;
    if (n < 1024) return n + ' B';
    if (n < 1048576) return (Math.round(n / 1024)) + ' KB';
    return (Math.round(n / 104857.6) / 10) + ' MB';
  }
  function ltr(x) { return '<span dir="ltr">' + esc(x) + '</span>'; }

  function fmtNum(n) {
    n = Number(n) || 0;
    var s = '' + Math.round(n), out = '', c = 0, i;
    for (i = s.length - 1; i >= 0; i--) {
      out = s.charAt(i) + out;
      c++;
      if (c % 3 === 0 && i > 0) out = ',' + out;
    }
    return out;
  }

  /* ---------- sha-256 (pure ES5, incremental) ---------- */
  var K = [
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
  ];

  function rotr(x, n) { return (x >>> n) | (x << (32 - n)); }

  function Sha256() {
    this.h = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
    this.tail = [];
    this.total = 0;
  }

  Sha256.prototype.block = function (b) {
    var w = new Array(64), i, t1, t2, s0, s1, ch, maj, S0, S1;
    for (i = 0; i < 16; i++) {
      w[i] = ((b[i * 4] & 255) << 24) | ((b[i * 4 + 1] & 255) << 16) | ((b[i * 4 + 2] & 255) << 8) | (b[i * 4 + 3] & 255);
    }
    for (i = 16; i < 64; i++) {
      s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3);
      s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) | 0;
    }
    var a = this.h[0], bb = this.h[1], c = this.h[2], d = this.h[3],
      e = this.h[4], f = this.h[5], g = this.h[6], h = this.h[7];
    for (i = 0; i < 64; i++) {
      S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
      ch = (e & f) ^ ((~e) & g);
      t1 = (h + S1 + ch + K[i] + w[i]) | 0;
      S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
      maj = (a & bb) ^ (a & c) ^ (bb & c);
      t2 = (S0 + maj) | 0;
      h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = bb; bb = a; a = (t1 + t2) | 0;
    }
    this.h[0] = (this.h[0] + a) | 0;
    this.h[1] = (this.h[1] + bb) | 0;
    this.h[2] = (this.h[2] + c) | 0;
    this.h[3] = (this.h[3] + d) | 0;
    this.h[4] = (this.h[4] + e) | 0;
    this.h[5] = (this.h[5] + f) | 0;
    this.h[6] = (this.h[6] + g) | 0;
    this.h[7] = (this.h[7] + h) | 0;
  };

  Sha256.prototype.update = function (u8) {
    var i = 0, n = u8.length, t;
    this.total += n;
    if (this.tail.length) {
      while (this.tail.length < 64 && i < n) this.tail.push(u8[i++]);
      if (this.tail.length === 64) { this.block(this.tail); this.tail = []; }
    }
    while (i + 64 <= n) { this.block(u8.subarray(i, i + 64)); i += 64; }
    while (i < n) { this.tail.push(u8[i++]); }
    return this;
  };

  Sha256.prototype.hex = function () {
    var tail = this.tail.slice(0), bits = this.total * 8, i, j;
    var hi = Math.floor(bits / 4294967296), lo = bits % 4294967296;
    tail.push(0x80);
    while (tail.length % 64 !== 56) tail.push(0);
    tail.push((hi >>> 24) & 255, (hi >>> 16) & 255, (hi >>> 8) & 255, hi & 255);
    tail.push((lo >>> 24) & 255, (lo >>> 16) & 255, (lo >>> 8) & 255, lo & 255);
    for (i = 0; i < tail.length; i += 64) this.block(tail.slice(i, i + 64));
    var out = '';
    for (j = 0; j < 8; j++) out += ('00000000' + (this.h[j] >>> 0).toString(16)).slice(-8);
    return out;
  };

  function sha256Text(str) {
    var s = unescape(encodeURIComponent(str)), u = new Uint8Array(s.length), i;
    for (i = 0; i < s.length; i++) u[i] = s.charCodeAt(i);
    return new Sha256().update(u).hex();
  }

  function toHex(buf) {
    var a = new Uint8Array(buf), s = '', i;
    for (i = 0; i < a.length; i++) s += ('0' + a[i].toString(16)).slice(-2);
    return s;
  }

  var CHUNK = 512 * 1024;

  function chunkedHash(file, onProgress, cb) {
    var h = new Sha256(), off = 0;
    function step() {
      var end = Math.min(off + CHUNK, file.size);
      var piece;
      try { piece = file.slice ? file.slice(off, end) : file; } catch (e) { piece = file; }
      var fr = new FileReader();
      fr.onload = function (e) {
        try {
          h.update(new Uint8Array(e.target.result));
        } catch (err) {
          cb((window.SERU_ADD_MSG && window.SERU_ADD_MSG.read) || 'read error');
          return;
        }
        off = end;
        if (onProgress) onProgress(file.size ? off / file.size : 1);
        if (off < file.size) setTimeout(step, 0);
        else cb(null, h.hex());
      };
      fr.onerror = function () { cb((window.SERU_ADD_MSG && window.SERU_ADD_MSG.read) || 'read error'); };
      fr.readAsArrayBuffer(piece);
    }
    step();
  }

  function hashFile(file, onProgress, cb) {
    if (window.crypto && window.crypto.subtle && window.crypto.subtle.digest && window.FileReader) {
      var fr = new FileReader();
      fr.onload = function (e) {
        try {
          window.crypto.subtle.digest('SHA-256', e.target.result).then(function (buf) {
            if (onProgress) onProgress(1);
            cb(null, toHex(buf));
          })['catch'](function () { chunkedHash(file, onProgress, cb); });
        } catch (err) { chunkedHash(file, onProgress, cb); }
      };
      fr.onerror = function () { chunkedHash(file, onProgress, cb); };
      try {
        fr.readAsArrayBuffer(file);
        return;
      } catch (e2) { /* fall through */ }
    }
    chunkedHash(file, onProgress, cb);
  }

  /* ---------- misc ---------- */
  function specLabel(key) {
    for (var i = 0; i < SPECS.length; i++) if (SPECS[i][0] === key) return SPECS[i];
    return null;
  }

  function toast(text) {
    var el = document.getElementById('seruAddToast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'seruAddToast';
      el.style.cssText = 'position:fixed;bottom:16px;right:16px;z-index:80;background:#061422;color:#F8F5EE;' +
        'border:1px solid #C8A45C;padding:10px 16px;font-size:.88em;max-width:80%;opacity:0;' +
        '-webkit-transition:opacity .25s;transition:opacity .25s;';
      document.body.appendChild(el);
    }
    el.innerHTML = text;
    el.style.opacity = '1';
    setTimeout(function () { el.style.opacity = '0'; }, 2600);
  }

  function copyText(txt, cb) {
    var done = false;
    try {
      var ta = document.createElement('textarea');
      ta.value = txt;
      ta.style.position = 'fixed';
      ta.style.top = '-1000px';
      document.body.appendChild(ta);
      ta.select();
      done = document.execCommand && document.execCommand('copy');
      document.body.removeChild(ta);
    } catch (e) { done = false; }
    if (cb) cb(done);
  }

  function qs(name) {
    var m = new RegExp('[?&]' + name + '=([^&#]*)').exec(window.location.search);
    return m ? decodeURIComponent(m[1].replace(/\+/g, ' ')) : '';
  }

  /* light page-view counter (silently skipped when the table is missing) */
  function track(path) {
    if (!configured) return;
    var day = todayISO();
    if (readRaw('seru_pv_' + day) === '1') return;
    writeRaw('seru_pv_' + day, '1');
    try {
      api('POST', '/rest/v1/rpc/addons_pv', { p_path: path || window.location.pathname }, function () {});
    } catch (e) {}
  }

  /* admin token shared with admin.html */
  function adminToken() { return readRaw('fanar_admin'); }

  function onReady(fn) {
    if (document.readyState === 'complete' || document.readyState === 'interactive') setTimeout(fn, 0);
    else if (document.addEventListener) document.addEventListener('DOMContentLoaded', fn);
    else window.onload = fn;
  }

  window.SERU_ADD = {
    cfg: CFG,
    configured: configured,
    SB: SB,
    KEY: KEY,
    SPECS: SPECS,
    specLabel: specLabel,
    $: $,
    esc: esc,
    api: api,
    lang: lang,
    isAr: isAr,
    relang: relang,
    readJSON: readJSON,
    writeJSON: writeJSON,
    readRaw: readRaw,
    writeRaw: writeRaw,
    dropRaw: dropRaw,
    todayISO: todayISO,
    fmtDate: fmtDate,
    fmtBytes: fmtBytes,
    fmtNum: fmtNum,
    ltr: ltr,
    sha256Text: sha256Text,
    hashFile: hashFile,
    Sha256: Sha256,
    toast: toast,
    copyText: copyText,
    qs: qs,
    track: track,
    adminToken: adminToken,
    onReady: onReady
  };
})();
