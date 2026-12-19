/* SERU i18n — locale files under assets/i18n/<code>.json
   Keys are the Arabic source strings. Missing key -> English. */
(function () {
  'use strict';
  var LANGS = ['ar', 'en', 'fr', 'es', 'de', 'it', 'tr', 'ru', 'el', 'zh', 'hi', 'fil'];
  var RTL = { ar: true };
  var cache = {};

  function ver() {
    var ss = document.getElementsByTagName('script');
    for (var i = 0; i < ss.length; i++) {
      var src = ss[i].src || '';
      if (src.indexOf('i18n.js') > -1 && src.indexOf('?') > -1) return src.split('?')[1];
    }
    return '';
  }

  function get(code, cb) {
    if (code === 'ar' || code === 'en') { cb({}); return; }
    if (cache[code]) { cb(cache[code]); return; }
    var x = new XMLHttpRequest();
    var q = ver();
    x.open('GET', 'assets/i18n/' + code + '.json' + (q ? '?' + q : ''), true);
    x.onreadystatechange = function () {
      if (x.readyState !== 4) return;
      var d = {};
      try { d = JSON.parse(x.responseText) || {}; } catch (e) { d = {}; }
      cache[code] = d;
      window.SERU_I18N.dict = d;
      try { document.dispatchEvent(new CustomEvent('seru:dict')); } catch (e) {}
      cb(d);
    };
    x.send(null);
  }

  function inMain(node) {
    var n = node;
    while (n && n !== document.body) {
      if (n.nodeName === 'MAIN') return true;
      n = n.parentNode;
    }
    return false;
  }

  window.SERU_I18N = {
    langs: LANGS,
    isRtl: function (code) { return !!RTL[code]; },
    load: get,
    dict: null,
    apply: function (code, dict) {
      /* never mix two languages on one page: if this page is not fully
         translated into the chosen language, render the whole page in English */
      if (code !== 'ar' && code !== 'en') {
        var probe = document.querySelectorAll('[data-en]');
        for (var pi = 0; pi < probe.length; pi++) {
          var pa = probe[pi].getAttribute('data-ar') || '';
          if (pa && !dict[pa]) { code = 'en'; break; }
        }
      }
      var html = document.documentElement;
      html.setAttribute('lang', code);
      html.setAttribute('dir', RTL[code] ? 'rtl' : 'ltr');
      var contentOnly = document.body.getAttribute('data-content') === 'ar-en';
      var nodes = document.querySelectorAll('[data-en]');
      for (var i = 0; i < nodes.length; i++) {
        var n = nodes[i];
        var ar = n.getAttribute('data-ar') || '';
        var en = n.getAttribute('data-en') || '';
        var text;
        if (code === 'ar') text = ar;
        else if (code === 'en') text = en;
        else if (contentOnly && inMain(n)) text = en;
        else text = dict[ar] || en;
        if (!n.getAttribute('data-ar')) n.setAttribute('data-ar', n.innerHTML);
        n.innerHTML = text;
      }
      var phs = document.querySelectorAll('[data-ph-en]');
      for (var j = 0; j < phs.length; j++) {
        var par = phs[j].getAttribute('data-ph-ar') || '';
        var pen = phs[j].getAttribute('data-ph-en') || '';
        var p;
        if (code === 'ar') p = par;
        else if (code === 'en') p = pen;
        else if (contentOnly && inMain(phs[j])) p = pen;
        else p = dict[par] || pen;
        phs[j].setAttribute('placeholder', p);
      }
    }
  };
})();
