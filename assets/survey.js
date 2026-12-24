/* SERU — survey page: two questions, optional reason, nominations.
   Writes rows to requests (insert only) and reads aggregated counts
   through SECURITY DEFINER functions. ES5, no dependencies. */
(function () {
  'use strict';

  var CFG = window.SERU_CONFIG || window.FANAR_CONFIG || {};
  var SB = CFG.supabaseUrl || CFG.supabase_url || '';
  var KEY = CFG.supabaseKey || CFG.supabase_key || CFG.supabaseAnonKey || '';
  var V1 = 'seru_survey_v1', V2 = 'seru_survey_v2';
  var choice = '', choice2 = '', loadedAt = 0;
  var MIN_MS = 6000;

  function $(id) { return document.getElementById(id); }
  function lang() { return document.documentElement.getAttribute('lang') || 'ar'; }
  function ar() { return lang() === 'ar'; }
  function tr(a, e) {
    if (ar()) return a;
    var d = (window.SERU_I18N && window.SERU_I18N.dict) || {};
    return d[a] || e;
  }
  function esc(s) {
    if (s === null || s === undefined) return '';
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function trim(s) { return String(s === null || s === undefined ? '' : s).replace(/^\s+|\s+$/g, ''); }

  function api(method, path, body, cb) {
    if (!SB || !KEY) { if (cb) cb(0, null); return; }
    var x = new XMLHttpRequest();
    x.open(method, SB + path, true);
    x.setRequestHeader('apikey', KEY);
    x.setRequestHeader('Authorization', 'Bearer ' + KEY);
    x.setRequestHeader('Content-Type', 'application/json');
    if (method === 'POST') x.setRequestHeader('Prefer', 'return=minimal');
    x.onreadystatechange = function () {
      if (x.readyState !== 4) return;
      var d = null;
      try { d = x.responseText ? JSON.parse(x.responseText) : null; } catch (e) { d = null; }
      if (cb) cb(x.status, d);
    };
    try { x.send(body ? JSON.stringify(body) : null); } catch (e) { if (cb) cb(0, null); }
  }

  function msg(kind, text) {
    var b = $('svMsg');
    if (!b) return;
    b.className = 'sv-msg on ' + kind;
    b.innerHTML = text;
  }

  function store(k, v) { try { window.localStorage.setItem(k, v); } catch (e) { } }
  function read(k) { try { return window.localStorage.getItem(k) || ''; } catch (e) { return ''; } }

  function lock(pair, v) {
    var y = $(pair === 1 ? 'svYes' : 'svYes2'), n = $(pair === 1 ? 'svNo' : 'svNo2');
    if (y) { y.disabled = true; if (v === 'yes') y.className = 'sv-btn yes on'; }
    if (n) { n.disabled = true; if (v === 'no') n.className = 'sv-btn no on'; }
  }

  function showReason() {
    var c = $('svWhyCard');
    if (c) c.style.display = 'block';
  }

  function vote(pair, v) {
    var kind = pair === 1 ? 'survey_vote' : 'survey_vote2';
    var key = pair === 1 ? V1 : V2;
    if (pair === 1) choice = v; else choice2 = v;
    lock(pair, v);
    store(key, v);
    api('POST', '/rest/v1/requests', { kind: kind, status: v, name: '', body: '' }, function (st) {
      if (st >= 200 && st < 300) {
        msg('ok', esc(tr('تم تسجيل صوتك. شكرًا.', 'Your vote is recorded. Thank you.')));
      } else {
        msg('err', esc(tr('مقدرناش نسجّل صوتك دلوقتي. جرّب تاني بعد شوية.',
          'We could not record your vote right now. Please try again shortly.')));
      }
      showReason();
      loadCounts();
    });
  }

  function sendReason() {
    var t = $('svWhy');
    var text = t ? trim(t.value) : '';
    if (!text) { hideReason(); return; }
    if (new Date().getTime() - loadedAt < MIN_MS) {
      msg('err', esc(tr('استنى ثانية كمان وجرّب تاني.', 'Wait a moment and try again.')));
      return;
    }
    api('POST', '/rest/v1/requests', {
      kind: 'survey_reason', status: choice || read(V1) || '',
      name: '', body: text.slice(0, 500)
    }, function (st) {
      if (st >= 200 && st < 300) msg('ok', esc(tr('وصلنا رأيك، شكرًا.', 'We received your view, thank you.')));
      else msg('err', esc(tr('الرأي ماحصلش حفظه. جرّب تاني.', 'Your view was not saved. Please try again.')));
      hideReason();
    });
  }

  function hideReason() {
    var c = $('svWhyCard');
    if (c) c.style.display = 'none';
  }

  function sendNom() {
    var n = $('svNomName'), sp = $('svNomSpec'), g = $('svNomGov'), ph = $('svNomPhone');
    var name = n ? trim(n.value) : '';
    var phone = ph ? trim(ph.value) : '';
    var cs = $('svNomConsent');
    if (!cs || !cs.checked) {
      msg('err', esc(tr('لازم توافق على نشر اسمك وتخصصك ومكتبك الأول.', 'You need to agree to your name, specialisation and office being published first.')));
      if (cs) cs.focus();
      return;
    }
    if (!name) {
      msg('err', esc(tr('اكتب اسمك الأول.', 'Write your name first.')));
      if (n) n.focus();
      return;
    }
    if ($('svNomSite') && trim($('svNomSite').value)) { return; }
    if (new Date().getTime() - loadedAt < MIN_MS) {
      msg('err', esc(tr('استنى ثانية كمان وجرّب تاني.', 'Wait a moment and try again.')));
      return;
    }
    api('POST', '/rest/v1/requests', {
      kind: 'survey_nominee', status: 'new',
      name: name.slice(0, 120),
      specialty: sp ? trim(sp.value).slice(0, 120) : '',
      governorate: g ? trim(g.value).slice(0, 120) : '',
      phone: phone.slice(0, 24),
      body: ''
    }, function (st) {
      if (st >= 200 && st < 300) {
        msg('ok', esc(tr('وصلنا ترشيحك، شكرًا.', 'We received your nomination, thank you.')));
        if (n) n.value = '';
        if (sp) sp.value = '';
        if (g) g.value = '';
        if (ph) ph.value = '';
        if (cs) cs.checked = false;
        loadCounts();
        loadNominees();
      } else {
        msg('err', esc(tr('الترشيح ماحصلش إرساله. جرّب تاني.', 'The nomination was not sent. Please try again.')));
      }
    });
  }

  function sendRec() {
    var n = $('svRecName'), w = $('svRecWhy');
    var name = n ? trim(n.value) : '';
    var why = w ? trim(w.value) : '';
    if (!name) {
      msg('err', esc(tr('اكتب اسم المحامي الأول.', 'Write the lawyer name first.')));
      if (n) n.focus();
      return;
    }
    if ($('svRecSite') && trim($('svRecSite').value)) { return; }
    if (new Date().getTime() - loadedAt < MIN_MS) {
      msg('err', esc(tr('استنى ثانية كمان وجرّب تاني.', 'Wait a moment and try again.')));
      return;
    }
    api('POST', '/rest/v1/requests', {
      kind: 'survey_recommend', status: 'new',
      name: name.slice(0, 120), body: why.slice(0, 500)
    }, function (st) {
      if (st >= 200 && st < 300) {
        msg('ok', esc(tr('وصلنا الترشيح، شكرًا.', 'We received the recommendation, thank you.')));
        if (n) n.value = '';
        if (w) w.value = '';
      } else {
        msg('err', esc(tr('الترشيح ماحصلش إرساله. جرّب تاني.', 'The recommendation was not sent. Please try again.')));
      }
    });
  }

  function countTo(el, target) {
    if (!el) return;
    var start = 0, steps = 18, i = 0;
    if (target < 1) { el.textContent = String(target); return; }
    var timer = setInterval(function () {
      i++;
      var v = Math.round((target * i) / steps);
      el.textContent = String(v);
      if (i >= steps) { clearInterval(timer); el.textContent = String(target); }
    }, 24);
  }

  function paint(yes, no, nom) {
    countTo($('svYesN'), yes);
    countTo($('svNoN'), no);
    countTo($('svNomN'), nom);
  }

  function loadCounts() {
    api('POST', '/rest/v1/rpc/seru_survey_counts', {}, function (st, d) {
      if (st >= 200 && st < 300 && d) {
        var r = (d instanceof Array) ? d[0] : d;
        if (r && typeof r.yes === 'number') paint(r.yes || 0, r.no || 0, r.nominees || 0);
      }
    });
  }

  function paintNominees(rows) {
    var box = $('svCards');
    if (!box) return;
    if (!rows || !rows.length) {
      box.innerHTML = '<p class="sv-empty">' + esc(tr('القائمة بتظهر هنا أول ما يبدأ الترشيح.', 'The list appears here as soon as nominations start.')) + '</p>';
      return;
    }
    var h = '', i, r;
    for (i = 0; i < rows.length && i < 60; i++) {
      r = rows[i] || {};
      h += '<div class="sv-person"><b>' + esc(r.name || '') + '</b>' +
        '<span>' + esc(r.specialty || '') + '</span>' +
        (r.governorate ? '<i>' + esc(r.governorate) + '</i>' : '') + '</div>';
    }
    box.innerHTML = h;
  }

  function loadNominees() {
    api('POST', '/rest/v1/rpc/seru_survey_nominees', {}, function (st, d) {
      if (st >= 200 && st < 300 && d) paintNominees(d instanceof Array ? d : []);
    });
  }

  function rise() {
    var els = document.querySelectorAll('.sv-rise'), i;
    for (i = 0; i < els.length; i++) els[i].className += ' in';
  }

  function init() {
    loadedAt = new Date().getTime();
    var y = $('svYes'), n = $('svNo');
    if (!y || !n) return;
    y.onclick = function () { vote(1, 'yes'); };
    n.onclick = function () { vote(1, 'no'); };
    var y2 = $('svYes2'), n2 = $('svNo2');
    if (y2) y2.onclick = function () { vote(2, 'yes'); };
    if (n2) n2.onclick = function () { vote(2, 'no'); };
    var s = $('svSend'), k = $('svSkip'), ns = $('svNomSend'), rs = $('svRecSend');
    if (s) s.onclick = sendReason;
    if (k) k.onclick = hideReason;
    if (ns) ns.onclick = sendNom;
    if (rs) rs.onclick = sendRec;

    var v1 = read(V1), v2 = read(V2);
    if (v1) { lock(1, v1); }
    if (v2) { lock(2, v2); }
    if (v1) msg('ok', esc(tr('صوتك مسجل بالفعل من الجهاز ده. شكرًا.', 'Your vote is already recorded from this device. Thank you.')));

    setTimeout(rise, 60);
    loadCounts();
    loadNominees();
    var sel = $('langSel');
    var savedLang = read('seru_lang');
    if (savedLang && savedLang !== 'ar' && window.SERU_I18N && window.SERU_I18N.load) {
      window.SERU_I18N.load(savedLang, function (dict) {
        window.SERU_I18N.apply(savedLang, dict || {});
        if (sel) sel.value = savedLang;
        setTimeout(function () { loadCounts(); loadNominees(); }, 120);
      });
    }
    if (sel && window.SERU_I18N) {
      sel.value = savedLang || lang();
      sel.onchange = function () {
        var code = sel.value;
        store('seru_lang', code);
        var load = window.SERU_I18N.load;
        if (load) {
          load(code, function (dict) { window.SERU_I18N.apply(code, dict || {}); });
        } else {
          window.SERU_I18N.apply(code, window.SERU_I18N.dict || {});
        }
        setTimeout(function () { loadCounts(); loadNominees(); }, 120);
      };
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
