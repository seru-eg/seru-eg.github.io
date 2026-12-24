/* ===========================================================
   SERU — service worker
   Pre-caches the pages and the shared files, so the site opens on a
   weak connection and shows the last saved copy when offline.
   Bump VERSION when the pages change.
   =========================================================== */
var VERSION = 'seru-v27-2026-12-24b';
var SHELL = [
  './',
  'index.html',
  'directory.html',
  'request.html',
  'templates.html',
  'calculator.html',
  'library.html',
  'faq.html',
  'news.html',
  'tools.html',
  'seafarers.html',
  'assessment.html',
  'route.html',
  'register.html',
  'case.html',
  'console.html',
  'terms.html',
  'privacy.html',
  'vault.html',
  'academy.html',
  'training.html',
  'law-of-day.html',
  'search.html',
  'stats.html',
  'offline.html',
  'manifest.json',
  'assets/style.css',
  'assets/config.js',
  'assets/i18n.js',
  'assets/app.js',
  'assets/addons/addons.css',
  'assets/addons/addons.js',
  'assets/addons/search-index.js',
  'assets/addons/tips-data.js',
  'assets/addons/law-of-day.js',
  'assets/addons/academy-data.js',
  'assets/addons/academy.js',
  'assets/addons/pwa.js',
  'assets/logo-gold.png',
  'assets/icon-192.png',
  'assets/favicon-32.png'
];

self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(VERSION).then(function (cache) {
      /* one by one: a missing file must not break the whole install */
      var jobs = [];
      for (var i = 0; i < SHELL.length; i++) {
        (function (url) {
          jobs.push(
            fetch(url, { credentials: 'same-origin' }).then(function (res) {
              if (res && (res.ok || res.type === 'opaque')) return cache.put(url, res);
            })['catch'](function () {})
          );
        })(SHELL[i]);
      }
      return Promise.all(jobs);
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      var jobs = [];
      for (var i = 0; i < keys.length; i++) {
        if (keys[i] !== VERSION && keys[i].indexOf('seru-') === 0) jobs.push(caches['delete'](keys[i]));
      }
      return Promise.all(jobs);
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('message', function (e) {
  if (e && e.data === 'skipWaiting') self.skipWaiting();
});

function isHtml(req, url) {
  if (req.mode === 'navigate') return true;
  return /\.html$/.test(url.pathname) || url.pathname === '/' || url.pathname === '';
}

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (!req || req.method !== 'GET') return;
  var url;
  try { url = new URL(req.url); } catch (err) { return; }
  if (url.origin !== self.location.origin) return;      /* never touch the database or fonts */

  if (isHtml(req, url)) {
    /* network first, saved copy second, offline page last */
    e.respondWith(
      fetch(req).then(function (res) {
        if (res && res.ok) {
          var copy = res.clone();
          caches.open(VERSION).then(function (c) { c.put(req, copy); });
        }
        return res;
      })['catch'](function () {
        return caches.match(req, { ignoreSearch: true }).then(function (hit) {
          return hit || caches.match('offline.html') || caches.match('index.html');
        });
      })
    );
    return;
  }

  var isCode = /\.(css|js|json)$/.test(url.pathname);

  if (isCode) {
    /* styles and scripts: network first, saved copy when offline */
    e.respondWith(
      fetch(req).then(function (res) {
        if (res && res.ok) {
          var copy = res.clone();
          caches.open(VERSION).then(function (c) { c.put(req, copy); });
        }
        return res;
      })['catch'](function () {
        return caches.match(req, { ignoreSearch: true });
      })
    );
    return;
  }

  /* images and the rest: saved copy first, then network */
  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then(function (hit) {
      if (hit) return hit;
      return fetch(req).then(function (res) {
        if (res && res.ok) {
          var copy = res.clone();
          caches.open(VERSION).then(function (c) { c.put(req, copy); });
        }
        return res;
      });
    })
  );
});
