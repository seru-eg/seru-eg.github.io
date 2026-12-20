/* SERU — training page: student request form (writes to requests, kind=training).
   ES5 only, no dependencies. */
(function () {
  'use strict';

  var CFG = window.SERU_CONFIG || window.FANAR_CONFIG || {};
  var SB = CFG.supabaseUrl || CFG.supabase_url || '';
  var KEY = CFG.supabaseKey || CFG.supabase_key || CFG.supabaseAnonKey || '';
  var configured = SB.indexOf('http') === 0 && KEY.length > 20;

  var YEARS = [
    ['first', 'السنة الأولى', 'First year'],
    ['second', 'السنة الثانية', 'Second year'],
    ['third', 'السنة الثالثة', 'Third year'],
    ['fourth', 'السنة الرابعة', 'Fourth year'],
    ['fifth', 'السنة الخامسة', 'Fifth year'],
    ['grad', 'متخرج', 'Graduate']
  ];

  function $(id) { return document.getElementById(id); }
  function lang() { return document.documentElement.getAttribute('lang') || 'ar'; }
  function ar() { return lang() === 'ar'; }
  function esc(s) {
    if (s === null || s === undefined) return '';
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function lists() { return window.SERU_LISTS || { specs: [], govs: [] }; }

  function TR(arText, enText) {
    if (ar()) return arText;
    var d = (window.SERU_I18N && window.SERU_I18N.dict) || {};
    return d[arText] || enText;
  }

  function msg(kind, text) {
    var b = $('trMsg');
    if (!b) return;
    b.className = 'form-msg ' + kind;
    b.innerHTML = text;
  }

  function fillSelects() {
    var A = ar(), i, L = lists();

    var yr = $('trYear');
    if (yr) {
      var y = '<option value="">' + esc(TR('اختر السنة', 'Choose the year')) + '</option>';
      for (i = 0; i < YEARS.length; i++) y += '<option value="' + YEARS[i][0] + '">' + esc(TR(YEARS[i][1], YEARS[i][2])) + '</option>';
      yr.innerHTML = y;
    }

    var gv = $('trGov');
    if (gv) {
      var g = '<option value="">' + esc(TR('اختر المحافظة', 'Choose the governorate')) + '</option>';
      var govs = L.govs || [];
      for (i = 0; i < govs.length; i++) {
        if (govs[i][3] && govs[i][3] !== 'EG') continue;
        g += '<option value="' + esc(govs[i][0]) + '">' + esc(TR(govs[i][1], govs[i][2])) + '</option>';
      }
      gv.innerHTML = g;
    }

    var sp = $('trSpec');
    if (sp) {
      var s = '<option value="">' + esc(TR('مش متأكد', 'Not sure yet')) + '</option>';
      var specs = L.specs || [];
      for (i = 0; i < specs.length; i++) s += '<option value="' + esc(specs[i].k) + '">' + esc(TR(specs[i].ar, specs[i].en)) + '</option>';
      sp.innerHTML = s;
    }
  }

  function yearLabel(v) {
    for (var i = 0; i < YEARS.length; i++) if (YEARS[i][0] === v) return ar() ? YEARS[i][1] : YEARS[i][2];
    return v || '';
  }

  function buildBody(university, year, note, email) {
    var parts = [];
    parts.push((ar() ? 'الجامعة: ' : 'University: ') + university);
    parts.push((ar() ? 'السنة الدراسية: ' : 'Study year: ') + yearLabel(year));
    if (email) parts.push((ar() ? 'إيميل: ' : 'Email: ') + email);
    if (note) parts.push((ar() ? 'ملاحظات: ' : 'Notes: ') + note);
    return parts.join(' · ');
  }

  function post(payload, done) {
    var x = new XMLHttpRequest();
    x.open('POST', SB + '/rest/v1/requests', true);
    x.setRequestHeader('apikey', KEY);
    x.setRequestHeader('Authorization', 'Bearer ' + KEY);
    x.setRequestHeader('Content-Type', 'application/json');
    x.setRequestHeader('Prefer', 'return=minimal');
    x.onreadystatechange = function () {
      if (x.readyState !== 4) return;
      done(x.status, x.responseText);
    };
    x.send(JSON.stringify(payload));
  }

  function submit(e) {
    if (e && e.preventDefault) e.preventDefault();
    var btn = $('trSubmit');
    var A = ar();

    var name = ($('trName') && $('trName').value || '').replace(/^\s+|\s+$/g, '');
    var uni = ($('trUniversity') && $('trUniversity').value || '').replace(/^\s+|\s+$/g, '');
    var year = $('trYear') ? $('trYear').value : '';
    var gov = $('trGov') ? $('trGov').value : '';
    var spec = $('trSpec') ? $('trSpec').value : '';
    var phone = ($('trPhone') && $('trPhone').value || '').replace(/^\s+|\s+$/g, '');
    var email = ($('trEmail') && $('trEmail').value || '').replace(/^\s+|\s+$/g, '');
    var note = ($('trNote') && $('trNote').value || '').replace(/^\s+|\s+$/g, '');

    if (!configured) { msg('err', A ? 'الخدمة مش متوصلة لسه.' : 'The service is not connected yet.'); return false; }
    if (name.length < 3) { msg('err', A ? 'اكتب الاسم بالكامل.' : 'Type your full name.'); return false; }
    if (!uni) { msg('err', A ? 'اكتب اسم الجامعة.' : 'Type your university.'); return false; }
    if (!year) { msg('err', A ? 'اختار السنة الدراسية.' : 'Choose your study year.'); return false; }
    if (!gov) { msg('err', A ? 'اختار المحافظة.' : 'Choose your governorate.'); return false; }
    if (phone.replace(/\D/g, '').length < 8) { msg('err', A ? 'اكتب رقم موبايل صحيح.' : 'Type a valid mobile number.'); return false; }
    if (email && email.indexOf('@') < 1) { msg('err', A ? 'الإيميل مش صحيح.' : 'That email does not look right.'); return false; }

    if (btn) btn.disabled = true;
    msg('ok', A ? 'بيتم الإرسال...' : 'Sending...');

    var base = {
      kind: 'training',
      name: name,
      phone: phone,
      governorate: gov,
      specialty: spec || null,
      body: buildBody(uni, year, note, email)
    };
    var full = {};
    var k;
    for (k in base) if (base.hasOwnProperty(k)) full[k] = base[k];
    if (email) full.email = email;
    full.status = 'new';

    post(full, function (st) {
      if (st === 201 || st === 200 || st === 204) { ok(); return; }
      /* fallback: some deployments restrict the extra columns for anonymous inserts */
      post(base, function (st2) {
        if (st2 === 201 || st2 === 200 || st2 === 204) { ok(); return; }
        if (btn) btn.disabled = false;
        msg('err', A ? 'مقدرناش نرسل الطلب دلوقتي. جرّب تاني بعد شوية، أو ابعتلنا على صفحة «اطلب محامي».' : 'We could not send the request right now. Try again shortly, or use the “Request a lawyer” page.');
      });
    });

    function ok() {
      var form = $('trForm');
      if (form) {
        form.innerHTML = '<div class="form-msg ok" style="display:block">' +
          (A
            ? '<b>وصلنا طلبك.</b><br>هنراجعه ونتواصل معاك على الرقم اللي كتبته لو لقينا مكتب مناسب. مفيش وعد مضمون، والخدمة مجانية.'
            : '<b>We have your request.</b><br>We will review it and contact you on the number you gave if we find a suitable office. Nothing is guaranteed, and the service is free.') +
          '</div>';
      }
    }
    return false;
  }

  function init() {
    var form = $('trForm');
    if (!form) return;
    fillSelects();
    form.onsubmit = submit;
    var sel = $('langSel');
    if (sel) sel.addEventListener('change', function () { setTimeout(fillSelects, 60); setTimeout(fillSelects, 600); });
    document.addEventListener('seru:dict', fillSelects);
    if (window.MutationObserver) {
      var last = document.documentElement.getAttribute('lang');
      new MutationObserver(function () {
        var now = document.documentElement.getAttribute('lang');
        if (now !== last) { last = now; fillSelects(); }
      }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
    }
    if (window.SERU_I18N) window.SERU_I18N.apply(lang(), (window.SERU_I18N.dict) || {});
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
