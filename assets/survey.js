/* SERU — survey page: one question, two buttons, optional reason.
   Writes to requests (kind=survey_vote / kind=survey_reason), reads only
   the aggregated counts RPC. ES5 only, no dependencies. */
(function () {
  'use strict';

  var CFG = window.SERU_CONFIG || window.FANAR_CONFIG || {};
  var SB = CFG.supabaseUrl || CFG.supabase_url || '';
  var KEY = CFG.supabaseKey || CFG.supabase_key || CFG.supabaseAnonKey || '';
  var VOTED = 'seru_survey_voted';
  var choice = '';

  function $(id) { return document.getElementById(id); }
  function lang() { return document.documentElement.getAttribute('lang') || 'ar'; }
  function ar() { return lang() === 'ar'; }

  function tr(arText, enText) {
    if (ar()) return arText;
    var d = (window.SERU_I18N && window.SERU_I18N.dict) || {};
    return d[arText] || enText;
  }

  function esc(s) {
    if (s === null || s === undefined) return '';
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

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

  function readVoted() {
    try { return window.localStorage.getItem(VOTED) || ''; } catch (e) { return ''; }
  }
  function writeVoted(v) {
    try { window.localStorage.setItem(VOTED, v); } catch (e) { }
  }

  function lockButtons(v) {
    var y = $('svYes'), n = $('svNo');
    if (y) y.disabled = true;
    if (n) n.disabled = true;
    if (v === 'yes' && y) y.className = 'sv-btn yes on';
    if (v === 'no' && n) n.className = 'sv-btn no on';
  }

  function sendVote(v) {
    choice = v;
    lockButtons(v);
    writeVoted(v);
    api('POST', '/rest/v1/requests', {
      kind: 'survey_vote',
      status: v,
      name: '',
      body: ''
    }, function (st) {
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

  function showReason() {
    var c = $('svWhyCard');
    if (c) c.style.display = 'block';
  }

  function sendReason() {
    var t = $('svWhy');
    var text = t ? (t.value || '').replace(/^\s+|\s+$/g, '') : '';
    if (!text) { hideReason(); return; }
    api('POST', '/rest/v1/requests', {
      kind: 'survey_reason',
      status: choice || readVoted() || '',
      name: '',
      body: text.slice(0, 500)
    }, function (st) {
      if (st >= 200 && st < 300) {
        msg('ok', esc(tr('وصلنا رأيك، شكرًا.', 'We received your view, thank you.')));
      } else {
        msg('err', esc(tr('الرأي ماحصلش حفظه. جرّب تاني.', 'Your view was not saved. Please try again.')));
      }
      hideReason();
    });
  }

  function hideReason() {
    var c = $('svWhyCard');
    if (c) c.style.display = 'none';
  }

  function sendNom() {
    var n = $('svNomName'), sp = $('svNomSpec'), g = $('svNomGov');
    var name = n ? (n.value || '').replace(/^\s+|\s+$/g, '') : '';
    var spec = sp ? (sp.value || '').replace(/^\s+|\s+$/g, '') : '';
    var gov = g ? (g.value || '').replace(/^\s+|\s+$/g, '') : '';
    if (!name) {
      msg('err', esc(tr('اكتب اسمك الأول.', 'Write your name first.')));
      if (n) n.focus();
      return;
    }
    api('POST', '/rest/v1/requests', {
      kind: 'survey_nominee',
      status: 'new',
      name: name.slice(0, 120),
      specialty: spec.slice(0, 120),
      governorate: gov.slice(0, 120),
      body: ''
    }, function (st) {
      if (st >= 200 && st < 300) {
        msg('ok', esc(tr('وصلنا ترشيحك، شكرًا.', 'We received your nomination, thank you.')));
        if (n) n.value = '';
        if (sp) sp.value = '';
        if (g) g.value = '';
        loadCounts();
        loadNominees();
      } else {
        msg('err', esc(tr('الترشيح ماحصلش إرساله. جرّب تاني.', 'The nomination was not sent. Please try again.')));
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
    var h = '', i;
    for (i = 0; i < rows.length && i < 60; i++) {
      var r = rows[i] || {};
      h += '<div class="sv-person"><b>' + esc(r.name || '') + '</b>' +
        '<span>' + esc(r.specialty || '') + '</span>' +
        (r.governorate ? '<i>' + esc(r.governorate) + '</i>' : '') + '</div>';
    }
    box.innerHTML = h;
  }

  function loadNominees() {
    /* Public list: a SECURITY DEFINER function returns name, specialty and
       governorate only — never contact details. */
    api('POST', '/rest/v1/rpc/seru_survey_nominees', {}, function (st, d) {
      if (st >= 200 && st < 300 && d) paintNominees(d instanceof Array ? d : []);
    });
  }

  function paint(yes, no, nom) {
    var y = $('svYesN'), n = $('svNoN'), p = $('svNomN');
    if (y) y.textContent = String(yes);
    if (n) n.textContent = String(no);
    if (p) p.textContent = String(typeof nom === 'number' ? nom : 0);
  }

  function loadCounts() {
    /* Aggregated counts only: a SECURITY DEFINER function returns two integers,
       no rows and no text. If it is not installed the counters stay at "—". */
    api('POST', '/rest/v1/rpc/seru_survey_counts', {}, function (st, d) {
      if (st >= 200 && st < 300 && d) {
        var row = (d instanceof Array) ? d[0] : d;
        if (row && (typeof row.yes === 'number' || typeof row.no === 'number')) {
          paint(row.yes || 0, row.no || 0, row.nominees);
        }
      }
    });
  }

  function sendRec() {
    var n = $('svRecName'), w = $('svRecWhy');
    var name = n ? (n.value || '').replace(/^\s+|\s+$/g, '') : '';
    var why = w ? (w.value || '').replace(/^\s+|\s+$/g, '') : '';
    if (!name) {
      msg('err', esc(tr('اكتب اسم المحامي الأول.', 'Write the lawyer name first.')));
      if (n) n.focus();
      return;
    }
    api('POST', '/rest/v1/requests', {
      kind: 'survey_recommend',
      status: 'new',
      name: name.slice(0, 120),
      body: why.slice(0, 500)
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

  function init() {
    var y = $('svYes'), n = $('svNo');
    if (!y || !n) return;
    y.onclick = function () { sendVote('yes'); };
    n.onclick = function () { sendVote('no'); };
    var s = $('svSend'), k = $('svSkip');
    if (s) s.onclick = sendReason;
    var rs = $('svRecSend');
    if (rs) rs.onclick = sendRec;
    if (k) k.onclick = hideReason;
    var v = readVoted();
    if (v) {
      lockButtons(v);
      msg('ok', esc(tr('صوتك مسجل بالفعل من الجهاز ده. شكرًا.', 'Your vote is already recorded from this device. Thank you.')));
    }
    var ns = $('svNomSend');
    if (ns) ns.onclick = sendNom;
    loadCounts();
    loadNominees();
    document.addEventListener('seru:dict', function () {
      if (choice || readVoted()) return;
      loadCounts();
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
