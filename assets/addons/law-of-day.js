/* ===========================================================
   SERU — «قانون النهارده» widget for the home page
   One line in index.html:  <div id="seru-law-of-day"></div>
   then: addons.js + tips-data.js + this file.
   =========================================================== */
(function () {
  'use strict';
  var A = window.SERU_ADD || null;
  var CACHE = 'seru_tip_cache';

  function esc(s) {
    if (A) return A.esc(s);
    if (s === null || s === undefined) return '';
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function todayISO() {
    var d = new Date();
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }
  function fmtDate(iso) {
    var p = String(iso || '').slice(0, 10).split('-');
    return p.length === 3 ? p[2] + '/' + p[1] + '/' + p[0] : '';
  }
  function lang() {
    if (A) return A.lang();
    try { return localStorage.getItem('seru_lang') || 'ar'; } catch (e) { return 'ar'; }
  }
  function readCache() {
    try { return JSON.parse(localStorage.getItem(CACHE) || 'null'); } catch (e) { return null; }
  }
  function writeCache(v) {
    try { localStorage.setItem(CACHE, JSON.stringify(v)); } catch (e) {}
  }

  function dayIndex() {
    var d = new Date();
    var start = new Date(d.getFullYear(), 0, 0);
    return Math.floor((d - start) / 86400000);
  }

  function bundled() {
    var tips = window.SERU_TIPS || [];
    if (!tips.length) return null;
    var t = tips[dayIndex() % tips.length];
    return { day: todayISO(), title_ar: t.t_ar, title_en: t.t_en, body_ar: t.b_ar, body_en: t.b_en, src: 'builtin' };
  }

  function style() {
    if (document.getElementById('seru-lod-style')) return;
    var css = '' +
      '.lod-sec{padding:44px 0}' +
      '.lod-card{background:#FFFFFF;border:1px solid #EAE3D2;border-top:3px solid #C8A45C;padding:26px 24px;max-width:860px;margin:0 auto}' +
      '.lod-eyebrow{color:#8A6A2A;font-size:.78em;letter-spacing:.18em;text-transform:uppercase;margin:0 0 8px}' +
      '.lod-card h2{font-family:Amiri,Times New Roman,serif;font-size:1.6em;color:#0A1E33;margin:0 0 10px;line-height:1.35}' +
      '.lod-body{font-size:1.06em;color:#22303E;margin:0 0 16px}' +
      '.lod-foot{border-top:1px solid #EAE3D2;padding-top:10px;font-size:.84em;color:#5B6674}' +
      '.lod-foot a{color:#8A6A2A;text-decoration:none;border-bottom:1px solid rgba(200,164,92,.5)}' +
      '.lod-date{display:inline-block;margin-left:10px}' +
      'html[dir="ltr"] .lod-date{margin-left:0;margin-right:10px}';
    var s = document.createElement('style');
    s.id = 'seru-lod-style';
    s.appendChild(document.createTextNode(css));
    document.getElementsByTagName('head')[0].appendChild(s);
  }

  function render(tip) {
    var host = document.getElementById('seru-law-of-day');
    if (!host) return;
    style();
    var ar = lang() === 'ar';
    var title = ar ? tip.title_ar : (tip.title_en || tip.title_ar);
    var body = ar ? tip.body_ar : (tip.body_en || tip.body_ar);
    var h = '';
    h += '<section class="sec lod-sec"><div class="wrap"><div class="lod-card">';
    h += '<p class="lod-eyebrow" data-ar="قانون النهارده" data-en="Law of the day">قانون النهارده</p>';
    h += '<h2 data-ar="' + esc(title || '') + '" data-en="' + esc(tip.title_en || title || '') + '">' + esc(title || '') + '</h2>';
    h += '<p class="lod-body" data-ar="' + esc(body || '') + '" data-en="' + esc(tip.body_en || body || '') + '">' + esc(body || '') + '</p>';
    h += '<div class="lod-foot"><span class="lod-date" data-ar="' + esc(fmtDate(tip.day)) + '" data-en="' + esc(fmtDate(tip.day)) + '">' + esc(fmtDate(tip.day)) + '</span>';
    h += '<a href="law-of-day.html" data-ar="كل النصائح" data-en="All tips">كل النصائح</a></div>';
    h += '</div></div></section>';
    host.innerHTML = h;
    if (A && A.relang) A.relang();
  }

  var DATECOLS = ['day', 'tip_date', 'date', 'publish_date', 'created_at'];
  var dateCol = null;

  function resolveDateCol(cb) {
    if (dateCol) { cb(dateCol); return; }
    var i = 0;
    function next() {
      if (i >= DATECOLS.length) { cb(null); return; }
      var c = DATECOLS[i++];
      A.api('GET', '/rest/v1/daily_tips?select=' + c + '&limit=1', null, function (st) {
        if (st === 200) { dateCol = c; cb(c); } else next();
      });
    }
    next();
  }

  function stampDate(tip, col) {
    var v = (tip && (tip[col] || tip.day || tip.created_at)) || '';
    return String(v).slice(0, 10);
  }

  function fetchTip(cb) {
    if (!A || !A.configured) { cb(null); return; }
    resolveDateCol(function (col) {
      if (!col) { cb(null); return; }
      var q = '/rest/v1/daily_tips?select=' + col + ',title_ar,title_en,body_ar,body_en&active=eq.true&';
      q += col === 'created_at'
        ? 'created_at=lte.' + encodeURIComponent(new Date().toISOString())
        : col + '=lte.' + todayISO();
      q += '&order=' + col + '.desc&limit=1';
      A.api('GET', q, null, function (st, d) {
        if (st === 200 && d && d.length && d[0].body_ar) {
          d[0].day = stampDate(d[0], col);
          d[0].src = 'db';
          cb(d[0]);
        } else cb(null);
      });
    });
  }

  function boot() {
    var host = document.getElementById('seru-law-of-day');
    if (!host) return;
    var c = readCache();
    var today = todayISO();
    /* only a tip that came from the database is worth keeping for the day;
       a built-in one is already precached, and caching it would hide a tip
       added to the database later the same day */
    if (c && c.day === today && c.tip && c.tip.src === 'db') { render(c.tip); return; }
    fetchTip(function (tip) {
      if (tip) { writeCache({ day: today, tip: tip }); render(tip); return; }
      var b = bundled();
      if (b) render(b);
    });
  }

  if (document.addEventListener) document.addEventListener('DOMContentLoaded', boot);
  else window.onload = boot;
})();
