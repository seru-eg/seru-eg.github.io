/* ===========================================================
   SERU — PWA glue (page 10)
   Registers the service worker, offers «ثبّت على الشاشة الرئيسية»,
   and shows a small offline notice. No libraries.
   Add one line before </body>:  <script src="assets/addons/pwa.js"></script>
   =========================================================== */
(function () {
  'use strict';
  var A = window.SERU_ADD || null;
  var SW = 'sw.js';
  var DISMISS = 'seru_install_dismissed';
  var deferred = null;

  function lang() {
    if (A) return A.lang();
    try { return localStorage.getItem('seru_lang') || 'ar'; } catch (e) { return 'ar'; }
  }
  function isAr() { return lang() === 'ar'; }
  function readRaw(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function writeRaw(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

  function css() {
    if (document.getElementById('seru-pwa-style')) return;
    var s = document.createElement('style');
    s.id = 'seru-pwa-style';
    s.appendChild(document.createTextNode(
      '.pwa-box{position:fixed;bottom:14px;left:14px;z-index:70;max-width:250px;background:#061422;color:#F8F5EE;' +
      'border:1px solid #C8A45C;padding:12px 30px 12px 14px;font-size:.84em;line-height:1.6;' +
      '-webkit-box-shadow:0 4px 14px rgba(0,0,0,.28);box-shadow:0 4px 14px rgba(0,0,0,.28)}' +
      '.pwa-box b{display:block;color:#C8A45C;margin:0 0 4px;font-size:1.02em}' +
      '.pwa-box button.go{display:block;margin:8px 0 0;background:#C8A45C;color:#061422;border:0;' +
      'padding:8px 14px;font:inherit;font-weight:700;cursor:pointer;width:100%}' +
      '.pwa-box button.x{position:absolute;top:2px;right:6px;background:none;border:0;color:#AEB9C4;' +
      'font-size:1.1em;cursor:pointer;padding:2px 6px}' +
      'html[dir="ltr"] .pwa-box{padding:12px 14px 12px 30px}' +
      'html[dir="ltr"] .pwa-box button.x{right:auto;left:6px}' +
      '.pwa-off{position:fixed;bottom:0;left:0;right:0;background:#7A2318;color:#FBEBE9;text-align:center;' +
      'font-size:.82em;padding:5px 8px;z-index:75}' +
      '@media (max-width:520px){.pwa-box{left:8px;right:8px;max-width:none;bottom:8px}}'
    ));
    document.getElementsByTagName('head')[0].appendChild(s);
  }

  function box(html, onInstall) {
    css();
    var old = document.getElementById('seruPwaBox');
    if (old && old.parentNode) old.parentNode.removeChild(old);
    var d = document.createElement('div');
    d.className = 'pwa-box';
    d.id = 'seruPwaBox';
    d.innerHTML = '<button class="x" type="button" aria-label="close">×</button>' + html;
    document.body.appendChild(d);
    d.getElementsByTagName('button')[0].onclick = function () {
      writeRaw(DISMISS, '1');
      if (d.parentNode) d.parentNode.removeChild(d);
    };
    if (onInstall) {
      var go = d.getElementsByTagName('button')[1];
      if (go) go.onclick = onInstall;
    }
  }

  function esc2(t) {
    return String(t === null || t === undefined ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function tr(arText, enText) {
    if (isAr()) return arText;
    var d = (window.SERU_I18N && window.SERU_I18N.dict) || {};
    return d[arText] || enText;
  }

  function offerInstall() {
    if (readRaw(DISMISS) === '1') return;
    var ar = isAr();
    box('<b>' + esc2(tr('ثبّت سرو على الشاشة الرئيسية', 'Install SERU on your home screen')) + '</b>' +
      esc2(tr('أيقونة على الشاشة، وتفتح أسرع، والشغل بيكمل لو النت ضعيف.',
          'An icon on the home screen, faster opening, and it keeps working on a weak connection.')) +
      '<button class="go" type="button">' + esc2(tr('ثبّت', 'Install')) + '</button>',
      function () {
        if (!deferred) return;
        deferred.prompt();
        if (deferred.userChoice && deferred.userChoice.then) {
          deferred.userChoice.then(function () { deferred = null; });
        }
        var b = document.getElementById('seruPwaBox');
        if (b && b.parentNode) b.parentNode.removeChild(b);
      });
  }

  function iosHint() {
    if (readRaw(DISMISS) === '1') return;
    var ar = isAr();
    box('<b>' + esc2(tr('ثبّت سرو على الشاشة الرئيسية', 'Install SERU on your home screen')) + '</b>' +
      esc2(tr('من زر المشاركة في سفاري: «إضافة إلى الشاشة الرئيسية».', 'In Safari, use Share then “Add to Home Screen”.')));
  }

  function offlineBanner(on) {
    var el = document.getElementById('seruOffline');
    if (on) {
      if (el) return;
      el = document.createElement('div');
      el.id = 'seruOffline';
      el.className = 'pwa-off';
      el.innerHTML = esc2(tr('مفيش نت دلوقتي — بتتصفح الصفحات المحفوظة على جهازك.', 'No connection — you are browsing pages saved on your device.'));
      document.body.appendChild(el);
    } else if (el && el.parentNode) {
      el.parentNode.removeChild(el);
    }
  }

  function register() {
    if (!('serviceWorker' in navigator)) return;
    if (location.protocol !== 'https:' && location.hostname !== 'localhost' && location.hostname !== '127.0.0.1') return;
    navigator.serviceWorker.register(SW).then(function (reg) {
      if (reg.active && !readRaw('seru_sw_notice')) {
        writeRaw('seru_sw_notice', '1');
      }
    })['catch'](function () {});
  }

  function boot() {
    register();
    window.addEventListener('beforeinstallprompt', function (e) {
      if (e && e.preventDefault) e.preventDefault();
      deferred = e;
      setTimeout(offerInstall, 12000);
    });
    window.addEventListener('appinstalled', function () {
      var b = document.getElementById('seruPwaBox');
      if (b && b.parentNode) b.parentNode.removeChild(b);
      writeRaw(DISMISS, '1');
    });
    if (!navigator.onLine) offlineBanner(true);
    window.addEventListener('online', function () { offlineBanner(false); });
    window.addEventListener('offline', function () { offlineBanner(true); });
    /* iOS has no beforeinstallprompt */
    var ua = navigator.userAgent || '';
    var isIos = /iPad|iPhone|iPod/.test(ua) && !window.MSStream;
    if (isIos && !navigator.standalone) setTimeout(iosHint, 3500);
  }

  if (document.readyState === 'complete' || document.readyState === 'interactive') setTimeout(boot, 0);
  else if (document.addEventListener) document.addEventListener('DOMContentLoaded', boot);
  else window.onload = boot;
})();
