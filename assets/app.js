/* SERU — maritime legal directory. ES5 only, no dependencies. */
(function () {
  'use strict';

  var CFG = window.SERU_CONFIG || window.FANAR_CONFIG || {};
  var SB = CFG.supabaseUrl || '';
  var KEY = CFG.supabaseKey || '';
  var configured = SB.indexOf('http') === 0 && KEY.length > 20;

  var SPECS = [
    { k: 'contracts', ar: 'توكيلات وعقود', en: 'Powers of attorney and contracts' },
    { k: 'family', ar: 'أحوال شخصية وأسرة', en: 'Family and personal status' },
    { k: 'labor', ar: 'قانون العمل', en: 'Labour law' },
    { k: 'property', ar: 'عقاري وإيجارات', en: 'Property and rent' },
    { k: 'corporate', ar: 'شركات وتجاري', en: 'Companies and commercial' },
    { k: 'criminal', ar: 'جنائي', en: 'Criminal' },
    { k: 'admin', ar: 'إداري وتعويضات', en: 'Administrative and compensation' },
    { k: 'tax', ar: 'ضرائب وتأمينات', en: 'Tax and social insurance' },
    { k: 'compensation', ar: 'تعويضات وحوادث', en: 'Compensation and accidents' },
    { k: 'ip', ar: 'ملكية فكرية وعلامات تجارية', en: 'Intellectual property and trademarks' },
    { k: 'enforcement', ar: 'تنفيذ أحكام وتحكيم', en: 'Enforcement and arbitration' },
    { k: 'immigration', ar: 'هجرة وتأشيرات', en: 'Immigration and visas' },
    { k: 'cyber', ar: 'جرائم إلكترونية وحماية مستهلك', en: 'Cybercrime and consumer protection' },
    { k: 'maritime', ar: 'قانون بحري', en: 'Maritime law' },
    { k: 'aviation', ar: 'قانون الطيران', en: 'Aviation law' }
  ];



  var GOVS = [
    ['cairo', 'القاهرة', 'Cairo'], ['giza', 'الجيزة', 'Giza'], ['alexandria', 'الإسكندرية', 'Alexandria'],
    ['qalyubia', 'القليوبية', 'Qalyubia'], ['sharqia', 'الشرقية', 'Sharqia'], ['dakahlia', 'الدقهلية', 'Dakahlia'],
    ['gharbia', 'الغربية', 'Gharbia'], ['monufia', 'المنوفية', 'Monufia'], ['beheira', 'البحيرة', 'Beheira'],
    ['kafrelsheikh', 'كفر الشيخ', 'Kafr El Sheikh'], ['damietta', 'دمياط', 'Damietta'], ['portsaid', 'بورسعيد', 'Port Said'],
    ['ismailia', 'الإسماعيلية', 'Ismailia'], ['suez', 'السويس', 'Suez'], ['northsinai', 'شمال سيناء', 'North Sinai'],
    ['southsinai', 'جنوب سيناء', 'South Sinai'], ['benisuef', 'بني سويف', 'Beni Suef'], ['fayoum', 'الفيوم', 'Fayoum'],
    ['minya', 'المنيا', 'Minya'], ['asyut', 'أسيوط', 'Asyut'], ['sohag', 'سوهاج', 'Sohag'],
    ['qena', 'قنا', 'Qena'], ['luxor', 'الأقصر', 'Luxor'], ['aswan', 'أسوان', 'Aswan'],
    ['redsea', 'البحر الأحمر', 'Red Sea'], ['newvalley', 'الوادي الجديد', 'New Valley'], ['matrouh', 'مطروح', 'Matrouh']
  ];

  var LANGS = [['ar', 'العربية', 'Arabic'], ['en', 'الإنجليزية', 'English'], ['fr', 'الفرنسية', 'French'],
    ['el', 'اليونانية', 'Greek'], ['it', 'الإيطالية', 'Italian'], ['es', 'الإسبانية', 'Spanish'],
    ['de', 'الألمانية', 'German'], ['tr', 'التركية', 'Turkish']];

  var COUNTRIES = [['EG', 'مصر', 'Egypt'], ['SA', 'السعودية', 'Saudi Arabia'], ['AE', 'الإمارات', 'UAE'],
    ['QA', 'قطر', 'Qatar'], ['KW', 'الكويت', 'Kuwait'], ['OM', 'عُمان', 'Oman'], ['BH', 'البحرين', 'Bahrain'],
    ['JO', 'الأردن', 'Jordan'], ['LB', 'لبنان', 'Lebanon'], ['GR', 'اليونان', 'Greece'], ['CY', 'قبرص', 'Cyprus'],
    ['TR', 'تركيا', 'Turkey'], ['MT', 'مالطا', 'Malta'], ['IT', 'إيطاليا', 'Italy'], ['GB', 'بريطانيا', 'United Kingdom'],
    ['PA', 'بنما', 'Panama'], ['LR', 'ليبيريا', 'Liberia'], ['MH', 'جزر مارشال', 'Marshall Islands'],
    ['SG', 'سنغافورة', 'Singapore'], ['IN', 'الهند', 'India'], ['PH', 'الفلبين', 'Philippines'], ['Other', 'أخرى', 'Other']];

  var FLAGS = [['PA', 'بنما', 'Panama'], ['LR', 'ليبيريا', 'Liberia'], ['MH', 'جزر مارشال', 'Marshall Islands'],
    ['MT', 'مالطا', 'Malta'], ['SG', 'سنغافورة', 'Singapore'], ['CY', 'قبرص', 'Cyprus'], ['GR', 'اليونان', 'Greece'],
    ['TR', 'تركيا', 'Turkey'], ['AE', 'الإمارات', 'UAE'], ['EG', 'مصر', 'Egypt'], ['BS', 'الباهاما', 'Bahamas'],
    ['HK', 'هونج كونج', 'Hong Kong'], ['IT', 'إيطاليا', 'Italy'], ['DE', 'ألمانيا', 'Germany'], ['NL', 'هولندا', 'Netherlands'],
    ['IN', 'الهند', 'India'], ['ID', 'إندونيسيا', 'Indonesia'], ['TZ', 'تنزانيا', 'Tanzania'], ['SA', 'السعودية', 'Saudi Arabia']];

  var PORTS = [['alexandria', 'الإسكندرية', 'Alexandria', 'EG'], ['portsaid', 'بورسعيد', 'Port Said', 'EG'],
    ['suez', 'السويس', 'Suez', 'EG'], ['damietta', 'دمياط', 'Damietta', 'EG'], ['safaga', 'سفاجا', 'Safaga', 'EG'],
    ['jeddah', 'جدة', 'Jeddah', 'SA'], ['dammam', 'الدمام', 'Dammam', 'SA'], ['jebelali', 'جبل علي', 'Jebel Ali', 'AE'],
    ['sharjah', 'الشارقة', 'Sharjah', 'AE'], ['piraeus', 'بيرايوس', 'Piraeus', 'GR'], ['limassol', 'ليماسول', 'Limassol', 'CY'],
    ['istanbul', 'إسطنبول', 'Istanbul', 'TR'], ['valletta', 'فاليتا', 'Valletta', 'MT'], ['genoa', 'جنوى', 'Genoa', 'IT'],
    ['rotterdam', 'روتردام', 'Rotterdam', 'NL'], ['hamburg', 'هامبورج', 'Hamburg', 'DE'], ['singapore', 'سنغافورة', 'Singapore', 'SG'],
    ['beirut', 'بيروت', 'Beirut', 'LB'], ['aqaba', 'العقبة', 'Aqaba', 'JO'], ['other', 'ميناء آخر', 'Other port', '']];

  var ASSESS = {
    injury: {
      ar: {
        title: 'إصابة أثناء العمل على السفينة',
        docs: ['تقرير طبي معتمد يوضح الإصابة ونسبة العجز إن وجدت', 'تقرير الحادث المحرر على السفينة', 'عقد العمل وكتاب البحار', 'إثبات الأجر (كشف المرتبات أو الحوالات)', 'بيانات الشهود وأرقامهم', 'صورة جواز السفر'],
        duration: 'من 3 لـ 12 شهر حسب جهة التعويض',
        authority: 'مكتب العمل المختص، التأمينات الاجتماعية، شركة التأمين',
        first: 'اعمل تقرير طبي معتمد في أقرب وقت، وصوّر تقرير الحادث قبل ما تسيب السفينة.'
      },
      en: {
        title: 'Injury during work on board',
        docs: ['A certified medical report stating the injury and any disability percentage', 'The accident report written on board', 'The employment contract and the seaman\u2019s book', 'Proof of wage (wage slips or transfers)', 'Witness names and numbers', 'A copy of your passport'],
        duration: '3 to 12 months, depending on the compensation route',
        authority: 'The competent labour office, social insurance, the insurance company',
        first: 'Get a certified medical report as early as you can, and photograph the accident report before you leave the vessel.'
      }
    },
    compensation: {
      ar: {
        title: 'مطالبة بتعويض',
        docs: ['تقرير طبي أو تقرير خبير يحدد الضرر', 'المستندات اللي تثبت واقعة الضرر', 'إثبات العلاقة بالشركة (عقد أو كتاب البحار)', 'مراسلات المطالبة السابقة', 'أي إيصالات مصاريف مرتبطة بالضرر'],
        duration: 'من 6 لـ 18 شهر حسب الطريق (تأمين أو محكمة)',
        authority: 'شركة التأمين أو المحكمة المختصة',
        first: 'ابعت مطالبة مكتوبة للشركة أو التأمين، واحتفظ بنسخة وتاريخ الإرسال.'
      },
      en: {
        title: 'A compensation claim',
        docs: ['A medical or expert report setting out the harm', 'Documents proving the harmful event', 'Proof of your relationship with the company (contract or seaman\u2019s book)', 'Earlier claim correspondence', 'Any receipts for costs linked to the harm'],
        duration: '6 to 18 months, depending on the route (insurance or court)',
        authority: 'The insurance company or the competent court',
        first: 'Send a written claim to the company or the insurer and keep a copy with the date you sent it.'
      }
    },
    wages: {
      ar: {
        title: 'أجور ومستحقات متأخرة',
        docs: ['عقد العمل', 'كشف المرتبات أو إثبات التحويلات', 'كشف حساب بنكي إن وجد', 'مراسلات المطالبة بالأجور', 'شهادة بمدة الخدمة من الشركة أو الوكيل'],
        duration: 'من 2 لـ 8 شهور',
        authority: 'مكتب العمل المختص أو المحكمة العمالية',
        first: 'اجمع إثبات المدة والأجر، وابعت مطالبة مكتوبة قبل أي خطوة تانية.'
      },
      en: {
        title: 'Unpaid wages and dues',
        docs: ['The employment contract', 'Wage slips or proof of transfers', 'A bank statement if you have one', 'Correspondence claiming the wages', 'A service certificate from the company or the agent'],
        duration: '2 to 8 months',
        authority: 'The competent labour office or the labour court',
        first: 'Collect proof of your service period and wage, then send a written claim before anything else.'
      }
    },
    contract: {
      ar: {
        title: 'نزاع عقد أو فصل',
        docs: ['عقد العمل وكل الملاحق', 'الإخطار أو خطاب الإنهاء', 'إثبات الأجر والمستحقات', 'مراسلات مع الشركة', 'شهادة مدة الخدمة'],
        duration: 'من 3 لـ 12 شهر',
        authority: 'مكتب العمل المختص أو المحكمة العمالية',
        first: 'صوّر العقد والإخطار، وحدد تاريخ الإنهاء بدقة قبل أي إجراء.'
      },
      en: {
        title: 'Contract dispute or dismissal',
        docs: ['The employment contract and all annexes', 'The notice or termination letter', 'Proof of wage and entitlements', 'Correspondence with the company', 'A service certificate'],
        duration: '3 to 12 months',
        authority: 'The competent labour office or the labour court',
        first: 'Photograph the contract and the notice, and pin down the exact termination date before anything else.'
      }
    },
    repat: {
      ar: {
        title: 'عودة من السفينة (ترحيل)',
        docs: ['عقد العمل وتاريخ انتهائه', 'جواز السفر وكتاب البحار', 'إثبات وجودك في الميناء الحالي', 'مراسلات مع الشركة أو الوكيل', 'بيانات السفينة والميناء'],
        duration: 'من أسابيع لشهور حسب البلد',
        authority: 'الشركة أو مالك السفينة، الوكيل، والقنصلية المصرية',
        first: 'تواصل مع القنصلية المصرية وسجّل حالتك، وابعت مطالبة كتابية للشركة.'
      },
      en: {
        title: 'Repatriation from the vessel',
        docs: ['The employment contract and its end date', 'Passport and seaman\u2019s book', 'Proof that you are at the current port', 'Correspondence with the company or agent', 'Vessel and port details'],
        duration: 'Weeks to months, depending on the country',
        authority: 'The company or shipowner, the agent, and the Egyptian consulate',
        first: 'Contact the Egyptian consulate and register your situation, then send a written demand to the company.'
      }
    }
  };

  function T(a, b) {
    var l = state.lang;
    if (l === 'ar') return a;
    if (l === 'en') return b;
    var d = window.SERU_I18N && window.SERU_I18N.dict;
    return (d && d[a]) || b;
  }

  var state = { lang: 'ar', lawyers: null, adminToken: null, adminStatus: 'pending', assess: null };

  /* ---------- helpers ---------- */
  function $(id) { return document.getElementById(id); }

  function esc(s) {
    if (s === null || s === undefined) return '';
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function api(method, path, body, cb, token, retried) {
    var x = new XMLHttpRequest();
    x.open(method, SB + path, true);
    x.setRequestHeader('apikey', KEY);
    x.setRequestHeader('Authorization', 'Bearer ' + (token || KEY));
    if (body !== null && body !== undefined) x.setRequestHeader('Content-Type', 'application/json');
    x.onreadystatechange = function () {
      if (x.readyState !== 4) return;
      /* an admin token that expired: renew it once, then repeat the call */
      if (x.status === 401 && token && !retried) {
        refreshSession(function (ok) {
          if (ok) api(method, path, body, cb, state.adminToken, true);
          else cb(x.status, null, x.responseText);
        });
        return;
      }
      var data = null;
      try { data = x.responseText ? JSON.parse(x.responseText) : null; } catch (e) { data = null; }
      cb(x.status, data, x.responseText);
    };
    x.send(body === null || body === undefined ? null : JSON.stringify(body));
  }

  function saveSession(d) {
    try {
      localStorage.setItem('fanar_admin', d.access_token);
      if (d.refresh_token) localStorage.setItem('fanar_admin_rt', d.refresh_token);
    } catch (e) {}
  }

  function clearSession() {
    try {
      localStorage.removeItem('fanar_admin');
      localStorage.removeItem('fanar_admin_rt');
    } catch (e) {}
    state.adminToken = null;
  }

  function refreshSession(cb) {
    var rt = null;
    try { rt = localStorage.getItem('fanar_admin_rt'); } catch (e) {}
    if (!rt) { if (cb) cb(false); return; }
    api('POST', '/auth/v1/token?grant_type=refresh_token', { refresh_token: rt }, function (st, d) {
      if (st === 200 && d && d.access_token) {
        state.adminToken = d.access_token;
        saveSession(d);
        if (cb) cb(true);
      } else {
        clearSession();
        if (cb) cb(false);
      }
    }, null, true);
  }

  function photoUrl(path) {
    if (!path) return '';
    return SB + '/storage/v1/object/public/lawyer-photos/' + path;
  }

  function specList(arr) {
    if (!arr || !arr.length) return '';
    var out = [];
    for (var i = 0; i < arr.length; i++) out.push(specLabel(arr[i]));
    return out.join(' · ');
  }

  function hasVal(arr, v) {
    if (!arr) return false;
    for (var i = 0; i < arr.length; i++) if (arr[i] === v) return true;
    return false;
  }

  function trName(arText, enText) {
    if (state.lang === 'ar') return arText;
    var d = (window.SERU_I18N && window.SERU_I18N.dict) || {};
    return d[arText] || enText;
  }

  function specLabel(k) {
    if (k === 'naval') k = 'maritime';
    if (k === 'personal') k = 'family';
    if (k === 'commercial') k = 'corporate';
    if (k === 'general') k = 'contracts';
    for (var i = 0; i < SPECS.length; i++) if (SPECS[i].k === k) return trName(SPECS[i].ar, SPECS[i].en);
    return k || '';
  }

  function govLabel(k) {
    for (var i = 0; i < GOVS.length; i++) if (GOVS[i][0] === k) return trName(GOVS[i][1], GOVS[i][2]);
    return k || '';
  }

  function fillSelects() {
    var i;
    var spec = $('spec');
    if (spec) {
      spec.innerHTML = '<option value="">' + trName('كل التخصصات', 'All specialisations') + '</option>';
      for (i = 0; i < SPECS.length; i++) {
        spec.innerHTML += '<option value="' + SPECS[i].k + '">' + esc(trName(SPECS[i].ar, SPECS[i].en)) + '</option>';
      }
    }
    var gov = $('gov');
    if (gov) {
      gov.innerHTML = '<option value="">' + trName('كل المحافظات', 'All governorates') + '</option>';
      for (i = 0; i < GOVS.length; i++) {
        gov.innerHTML += '<option value="' + GOVS[i][0] + '">' + esc(trName(GOVS[i][1], GOVS[i][2])) + '</option>';
      }
    }
    var rs = $('specialty');
    if (rs) {
      rs.innerHTML = '<option value="">' + trName('اختر التخصص', 'Choose a specialisation') + '</option>';
      for (i = 0; i < SPECS.length; i++) {
        rs.innerHTML += '<option value="' + SPECS[i].k + '">' + esc(trName(SPECS[i].ar, SPECS[i].en)) + '</option>';
      }
    }
    var ct = $('country');
    if (ct) {
      ct.innerHTML = '';
      for (i = 0; i < COUNTRIES.length; i++) {
        ct.innerHTML += '<option value="' + COUNTRIES[i][0] + '">' + esc(state.lang === 'ar' ? COUNTRIES[i][1] : COUNTRIES[i][2]) + '</option>';
      }
    }
    var sc = $('specChecks');
    if (sc && !sc.innerHTML) {
      var h = '';
      for (i = 0; i < SPECS.length; i++) {
        h += '<label class="chk"><input type="checkbox" name="spec" value="' + SPECS[i].k + '"> ' + esc(trName(SPECS[i].ar, SPECS[i].en)) + '</label>';
      }
      sc.innerHTML = h;
    }
    var lc = $('langChecks');
    if (lc && !lc.innerHTML) {
      var lh = '';
      for (i = 0; i < LANGS.length; i++) {
        lh += '<label class="chk"><input type="checkbox" name="lang" value="' + LANGS[i][0] + '"> ' + esc(state.lang === 'ar' ? LANGS[i][1] : LANGS[i][2]) + '</label>';
      }
      lc.innerHTML = lh;
    }
    var fl = $('flag');
    if (fl) {
      fl.innerHTML = '';
      for (i = 0; i < FLAGS.length; i++) {
        fl.innerHTML += '<option value="' + FLAGS[i][0] + '">' + esc(state.lang === 'ar' ? FLAGS[i][1] : FLAGS[i][2]) + '</option>';
      }
    }
    var pt = $('port');
    if (pt) {
      pt.innerHTML = '';
      for (i = 0; i < PORTS.length; i++) {
        pt.innerHTML += '<option value="' + PORTS[i][0] + '" data-c="' + PORTS[i][3] + '">' + esc(state.lang === 'ar' ? PORTS[i][1] : PORTS[i][2]) + '</option>';
      }
    }
    var oc = $('ownerCountry');
    if (oc) {
      oc.innerHTML = '';
      for (i = 0; i < COUNTRIES.length; i++) {
        oc.innerHTML += '<option value="' + COUNTRIES[i][0] + '">' + esc(state.lang === 'ar' ? COUNTRIES[i][1] : COUNTRIES[i][2]) + '</option>';
      }
    }
    var rs2 = $('rSpec');
    if (rs2) {
      rs2.innerHTML = '<option value="">' + trName('كل التخصصات', 'All specialisations') + '</option>';
      for (i = 0; i < SPECS.length; i++) rs2.innerHTML += '<option value="' + SPECS[i].k + '">' + esc(trName(SPECS[i].ar, SPECS[i].en)) + '</option>';
    }
    var rg2 = $('rGov');
    if (rg2) {
      rg2.innerHTML = '<option value="">' + trName('كل المحافظات', 'All governorates') + '</option>';
      for (i = 0; i < GOVS.length; i++) rg2.innerHTML += '<option value="' + GOVS[i][0] + '">' + esc(trName(GOVS[i][1], GOVS[i][2])) + '</option>';
    }
    var rg = $('governorate');
    if (rg) {
      rg.innerHTML = '<option value="">' + (state.lang === 'ar' ? 'اختر المحافظة' : 'Choose a governorate') + '</option>';
      for (i = 0; i < GOVS.length; i++) {
        rg.innerHTML += '<option value="' + GOVS[i][0] + '">' + esc(trName(GOVS[i][1], GOVS[i][2])) + '</option>';
      }
    }
  }

  /* ---------- language ---------- */
  function applyLang(lang) {
    state.lang = lang;
    try { localStorage.setItem('seru_lang', lang); } catch (e) {}
    var sel = $('langSel');
    if (sel) sel.value = lang;
    var after = function (dict) {
      if (window.SERU_I18N) window.SERU_I18N.apply(lang, dict || {});
      fillSelects();
      if (state.lawyers) renderList();
      if (state.profile) renderProfile(state.profile);
      if (state.adminToken) loadAdmin();
      if (state.assess) renderAssess(state.assess);
    };
    if (window.SERU_I18N) window.SERU_I18N.load(lang, after);
    else after({});
  }

  /* ---------- directory ---------- */
  function lawyerCard(l) {
    var ar = state.lang === 'ar';
    var href = 'lawyer.html?id=' + encodeURIComponent(l.id);
    return '<div class="lawyer-card">' +
      (l.photo_path ? '<img class="lc-photo" src="' + esc(photoUrl(l.photo_path)) + '" alt="">' : '') +
      '<h3><a href="' + href + '">' + esc(l.full_name) + '</a></h3>' +
      '<p class="spec">' + esc(specList(l.specialties)) + (l.bar_year ? ' · ' + (T('قيد ', 'Bar ')) + esc(l.bar_year) : '') + '</p>' +
      '<p class="meta"><span>' + esc(l.office_name || '') + '</span><span>' + esc(govLabel(l.governorate)) + '</span></p>' +
      '<a class="btn btn-ghost btn-sm" href="' + href + '">' + (T('الملف المهني', 'View profile')) + '</a>' +
      '</div>';
  }

  function renderList() {
    var box = $('list');
    if (!box) return;
    var ar = state.lang === 'ar';
    var q = ($('q') && $('q').value || '').toLowerCase();
    var sp = $('spec') ? $('spec').value : '';
    var gv = $('gov') ? $('gov').value : '';
    var out = [], i, l;
    var src = state.lawyers || [];
    for (i = 0; i < src.length; i++) {
      l = src[i];
      if (sp && !hasVal(l.specialties, sp)) continue;
      if (gv && l.governorate !== gv) continue;
      if (q) {
        var hay = ((l.full_name || '') + ' ' + (l.office_name || '') + ' ' + (l.bio || '')).toLowerCase();
        if (hay.indexOf(q) === -1) continue;
      }
      out.push(l);
    }
    if (!out.length) {
      box.innerHTML = '<div class="empty">' + (T('مفيش محامين منشورين مطابقين للبحث لسه. جرّب تغيّر التخصص أو المحافظة.', 'No published lawyers match this search yet. Try a different specialisation or governorate.')) + '</div>';
    } else {
      var html = '';
      for (i = 0; i < out.length; i++) html += lawyerCard(out[i]);
      box.innerHTML = html;
    }
    var c = $('count');
    if (c) c.innerHTML = (state.lang === 'ar') ? ('عدد النتائج: ' + out.length) : ('Results: ' + out.length);
  }

  function initDirectory() {
    var box = $('list');
    if (!box) return;
    if (!configured) {
      box.innerHTML = '<div class="empty">' + (state.lang === 'ar' ? 'الدليل مش متوصل بقاعدة البيانات لسه.' : 'The directory is not connected to the database yet.') + '</div>';
      return;
    }
    api('GET', '/rest/v1/lawyers_public?select=id,full_name,specialties,governorate,country,city,office_name,bar_year,bio,photo_path&order=full_name.asc', null, function (st, data) {
      if (st === 200 && data) {
        state.lawyers = data;
        renderList();
      } else {
        box.innerHTML = '<div class="empty">' + (state.lang === 'ar' ? 'تعذر تحميل الدليل دلوقتي. جرّب تحديث الصفحة.' : 'Could not load the directory right now. Please refresh.') + '</div>';
      }
    });
    var q = $('q'), sp = $('spec'), gv = $('gov');
    if (q) q.onkeyup = renderList;
    if (sp) sp.onchange = renderList;
    if (gv) gv.onchange = renderList;
  }

  /* ---------- profile ---------- */
  function renderProfile(l) {
    var box = $('profile');
    if (!box) return;
    var ar = state.lang === 'ar';
    var phone = (l.phone || '').replace(/\s+/g, '');
    var wa = (l.whatsapp || l.phone || '').replace(/\s+/g, '').replace(/^\+/, '');
    var html = '<div class="profile">';
    html += '<div class="profile-main">';
    html += '<div class="panel">';
    if (l.photo_path) html += '<img class="pf-photo" src="' + esc(photoUrl(l.photo_path)) + '" alt="' + esc(l.full_name) + '">';
    html += '<span class="badge badge-gold">' + esc(specList(l.specialties)) + '</span>';
    if (hasVal(l.specialties, 'maritime') || hasVal(l.specialties, 'naval')) html += ' <span class="badge">' + (T('بيشتغل في القضايا البحرية', 'Handles maritime cases')) + '</span>';
    html += '<h1 style="margin:10px 0 4px">' + esc(l.full_name) + '</h1>';
    html += '<p class="small" style="margin:0 0 16px">' + esc(l.office_name || '') + (l.governorate ? ' — ' + esc(govLabel(l.governorate)) : '') + '</p>';
    if (l.bio) html += '<p>' + esc(l.bio) + '</p>';
    if (l.expertise) {
      html += '<h2>' + (T('مجالات الخبرة', 'Areas of expertise')) + '</h2><p>' + esc(l.expertise) + '</p>';
    }
    if (l.certificates) {
      html += '<h2>' + (T('شهادات مهنية', 'Professional certificates')) + '</h2><p>' + esc(l.certificates) + '</p>';
    }
    if (l.office_photos && l.office_photos.length) {
      html += '<h2>' + (T('صور المكتب', 'Office photos')) + '</h2><div class="office-gallery">';
      for (var p = 0; p < l.office_photos.length; p++) {
        html += '<img src="' + esc(photoUrl(l.office_photos[p])) + '" alt="">';
      }
      html += '</div>';
    }
    html += '</div>';
    html += '</div>';
    html += '<div class="profile-side">';
    html += '<div class="panel"><h2>' + (T('البيانات المهنية', 'Professional details')) + '</h2><ul class="kv">';
    html += '<li><b>' + (T('رقم القيد', 'Bar number')) + '</b> ' + esc(l.bar_number || '—') + '</li>';
    if (l.bar_year) html += '<li><b>' + (T('سنة القيد', 'Year')) + '</b> ' + esc(l.bar_year) + '</li>';
    html += '<li><b>' + (T('التخصصات', 'Specialisations')) + '</b> ' + esc(specList(l.specialties)) + '</li>';
    if (l.languages && l.languages.length) html += '<li><b>' + (T('اللغات', 'Languages')) + '</b> ' + esc(l.languages.join(' · ')) + '</li>';
    if (l.years_experience) html += '<li><b>' + (T('سنوات الخبرة', 'Experience')) + '</b> ' + esc(l.years_experience) + (T(' سنة', ' years')) + '</li>';
    html += '<li><b>' + (T('المحافظة', 'Governorate')) + '</b> ' + esc(govLabel(l.governorate)) + '</li>';
    if (l.office_name) html += '<li><b>' + (T('المكتب', 'Office')) + '</b> ' + esc(l.office_name) + '</li>';
    if (l.address) html += '<li><b>' + (T('العنوان', 'Address')) + '</b> ' + esc(l.address) + '</li>';
    html += '</ul>';
    if (l.map_link) html += '<p style="margin:14px 0 0"><a class="btn btn-ghost btn-block" href="' + esc(l.map_link) + '" target="_blank" rel="nofollow">' + (T('الموقع على الخريطة', 'Location on the map')) + '</a></p>';
    html += '</div>';
    html += '<div class="panel"><h2>' + (T('التواصل', 'Contact')) + '</h2>';
    if (phone) html += '<p><a class="btn btn-dark btn-block" href="tel:' + esc(phone) + '">' + (T('اتصال', 'Call')) + ' ' + esc(l.phone) + '</a></p>';
    if (wa) html += '<p><a class="btn btn-ghost btn-block" href="https://wa.me/' + esc(wa) + '" rel="nofollow">' + (T('واتساب', 'WhatsApp')) + '</a></p>';
    if (l.email) html += '<p><a class="btn btn-ghost btn-block" href="mailto:' + esc(l.email) + '">' + esc(l.email) + '</a></p>';
    html += '<p class="small" style="margin-top:14px">' + (T('الأتعاب والاتفاق بينك وبين المحامي مباشرة.', 'Fees and terms are agreed directly between you and the lawyer.')) + '</p>';
    html += '</div></div></div>';
    box.innerHTML = html;
  }

  function initProfile() {
    var box = $('profile');
    if (!box) return;
    var m = /[?&]id=([^&]+)/.exec(window.location.search);
    if (!m) { box.innerHTML = '<div class="empty">' + (state.lang === 'ar' ? 'الملف غير موجود.' : 'Profile not found.') + '</div>'; return; }
    var id = decodeURIComponent(m[1]);
    api('GET', '/rest/v1/lawyers_public?select=*&id=eq.' + encodeURIComponent(id), null, function (st, data) {
      if (st === 200 && data && data.length) {
        state.profile = data[0];
        renderProfile(data[0]);
      } else {
        box.innerHTML = '<div class="empty">' + (state.lang === 'ar' ? 'الملف غير موجود أو مش منشور.' : 'This profile does not exist or is not published.') + '</div>';
      }
    });
  }

  /* ---------- registration ---------- */
  function msg(box, kind, text) {
    if (!box) return;
    box.className = 'form-msg ' + kind;
    box.innerHTML = text;
  }

  function compressImage(file, maxW, cb) {
    var isImg = /^image\//.test(file.type || '');
    var cv = document.createElement('canvas');
    if (!isImg || !window.FileReader || !cv.getContext || /pdf/.test(file.type || '')) { cb(file); return; }
    var reader = new FileReader();
    reader.onload = function (e) {
      var img = new Image();
      img.onload = function () {
        try {
          var scale = Math.min(1, maxW / img.width);
          cv.width = Math.round(img.width * scale);
          cv.height = Math.round(img.height * scale);
          cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
          if (cv.toBlob) {
            cv.toBlob(function (b) { cb(b || file); }, 'image/jpeg', 0.82);
          } else { cb(file); }
        } catch (err) { cb(file); }
      };
      img.onerror = function () { cb(file); };
      img.src = e.target.result;
    };
    reader.onerror = function () { cb(file); };
    reader.readAsDataURL(file);
  }

  function uploadFile(file, bucket, folder, cb) {
    var ext = (file.name || 'x.jpg').split('.').pop().toLowerCase();
    if (!/^(jpg|jpeg|png|pdf|webp)$/.test(ext)) ext = 'jpg';
    var path = folder + '/' + (new Date().getTime()) + '-' + Math.floor(Math.random() * 1e6) + '.' + ext;
    var x = new XMLHttpRequest();
    x.open('POST', SB + '/storage/v1/object/' + bucket + '/' + path, true);
    x.setRequestHeader('apikey', KEY);
    x.setRequestHeader('Authorization', 'Bearer ' + KEY);
    x.setRequestHeader('Content-Type', file.type || 'application/octet-stream');
    x.setRequestHeader('x-upsert', 'false');
    x.onreadystatechange = function () {
      if (x.readyState !== 4) return;
      if (x.status >= 200 && x.status < 300) cb(null, path);
      else cb(new Error('upload ' + x.status));
    };
    x.send(file);
  }

  function checkedValues(name) {
    var out = [];
    var els = document.getElementsByName(name);
    for (var i = 0; i < els.length; i++) if (els[i].checked) out.push(els[i].value);
    return out;
  }

  function initRegister() {
    var form = $('regForm');
    if (!form) return;
    form.onsubmit = function (ev) {
      if (ev && ev.preventDefault) ev.preventDefault();
      return doRegister();
    };
  }

  function doRegister() {
    var ar = state.lang === 'ar';
    var box = $('regMsg');
    var v = function (id) { var e = $(id); return e ? (e.value || '').replace(/^\s+|\s+$/g, '') : ''; };
    var need = [['full_name', T('الاسم الكامل', 'Full name')], ['bar_number', T('رقم القيد', 'Bar number')],
      ['bar_expiry', T('تاريخ انتهاء العضوية', 'Membership expiry')],
      ['governorate', T('المحافظة', 'Governorate')], ['office_name', T('اسم المكتب', 'Office name')],
      ['phone', T('رقم الموبايل', 'Mobile number')], ['bio', T('النبذة', 'Biography')]];
    for (var i = 0; i < need.length; i++) {
      if (!v(need[i][0])) { msg(box, 'err', (T('محتاج تدخل: ', 'Please fill in: ')) + need[i][1]); return false; }
    }
    var expiry = v('bar_expiry');
    if (expiry) {
      var today = new Date();
      var t = today.getFullYear() + '-' + ('0' + (today.getMonth() + 1)).slice(-2) + '-' + ('0' + today.getDate()).slice(-2);
      if (expiry < t) { msg(box, 'err', T('تاريخ انتهاء العضوية في الماضي — لازم تكون العضوية سارية.', 'The membership expiry date is in the past — the membership must be valid.')); return false; }
    }
    if (!$('pledge') || !$('pledge').checked) {
      msg(box, 'err', T('لازم توافق على الإقرار قبل الإرسال.', 'You must accept the declaration before submitting.'));
      return false;
    }
    if (!configured) { msg(box, 'err', T('التسجيل مش متوصل بقاعدة البيانات لسه.', 'Registration is not connected to the database yet.')); return false; }

    var btn = $('regSubmit');
    if (btn) { btn.disabled = true; btn.innerHTML = T('بيتم الإرسال...', 'Submitting...'); }
    msg(box, 'info', T('بيتم رفع المستندات وإرسال الملف...', 'Uploading documents and submitting...'));

    var barCard = $('bar_card') && $('bar_card').files ? $('bar_card').files[0] : null;
    var taxCard = $('tax_card') && $('tax_card').files ? $('tax_card').files[0] : null;
    var caseDocs = $('case_docs') && $('case_docs').files ? $('case_docs').files : [];
    var photo = $('photo') && $('photo').files ? $('photo').files[0] : null;
    var officePhotos = $('office_photos') && $('office_photos').files ? $('office_photos').files : [];

    var paths = { bar: null, tax: null, photo: null, cases: [], office: [] };
    var jobs = [];
    if (photo) jobs.push({ f: photo, key: 'photo', bucket: 'lawyer-photos', max: 900 });
    if (barCard) jobs.push({ f: barCard, key: 'bar', bucket: 'lawyer-docs', max: 1400 });
    if (taxCard) jobs.push({ f: taxCard, key: 'tax', bucket: 'lawyer-docs', max: 1400 });
    var k;
    for (k = 0; k < caseDocs.length && k < 5; k++) jobs.push({ f: caseDocs[k], key: 'cases', bucket: 'lawyer-docs', max: 1400 });
    for (k = 0; k < officePhotos.length && k < 4; k++) jobs.push({ f: officePhotos[k], key: 'office', bucket: 'lawyer-photos', max: 1000 });

    var idx = 0;
    function next() {
      if (idx >= jobs.length) { submitRow(); return; }
      var job = jobs[idx++];
      compressImage(job.f, job.max, function (f) {
        uploadFile(f, job.bucket, 'reg', function (err, path) {
          if (err) {
            if (btn) { btn.disabled = false; btn.innerHTML = T('إرسال الملف للمراجعة', 'Submit the profile for review'); }
            msg(box, 'err', T('حصل خطأ في رفع أحد الملفات. جرّب تاني أو ارفع ملف أصغر.', 'One of the files failed to upload. Try again or upload a smaller file.'));
            return;
          }
          if (job.key === 'cases') paths.cases.push(path);
          else if (job.key === 'office') paths.office.push(path);
          else paths[job.key] = path;
          next();
        });
      });
    }

    function submitRow() {
      var specs = checkedValues('spec');
      if (!specs.length) {
        if (btn) { btn.disabled = false; btn.innerHTML = T('إرسال الملف للمراجعة', 'Submit the profile for review'); }
        msg(box, 'err', T('اختار تخصص واحد على الأقل.', 'Choose at least one specialisation.'));
        return;
      }
      var body = {
        full_name: v('full_name'),
        bar_number: v('bar_number'),
        bar_record: v('bar_record'),
        bar_year: v('bar_year') ? parseInt(v('bar_year'), 10) : null,
        bar_expiry: v('bar_expiry') || null,
        country: v('country') || 'EG',
        governorate: v('governorate'),
        city: v('city'),
        specialties: specs,
        languages: checkedValues('lang'),
        years_experience: v('years_experience') ? parseInt(v('years_experience'), 10) : null,
        expertise: v('expertise'),
        certificates: v('certificates'),
        office_name: v('office_name'),
        address: v('address'),
        map_link: v('map_link'),
        phone: v('phone'),
        whatsapp: v('whatsapp'),
        email: v('email'),
        bio: v('bio'),
        photo_path: paths.photo,
        office_photos: paths.office,
        cases_summary: v('cases_summary'),
        bar_card_path: paths.bar,
        tax_card_path: paths.tax,
        case_docs: paths.cases,
        pledge: true
      };
      var email = v('email');
      var pass = $('pass') ? $('pass').value : '';
      var pass2 = $('pass2') ? $('pass2').value : '';
      if (!email || !pass) {
        if (btn) { btn.disabled = false; btn.innerHTML = T('إرسال الملف للمراجعة', 'Submit the profile for review'); }
        msg(box, 'err', T('محتاج بريد إلكتروني وكلمة سر للدخول لسكرتير المحامي.', 'An email and a password are needed to sign in to the lawyer console.'));
        return;
      }
      if (pass.length < 6 || pass !== pass2) {
        if (btn) { btn.disabled = false; btn.innerHTML = T('إرسال الملف للمراجعة', 'Submit the profile for review'); }
        msg(box, 'err', T('كلمة السر لازم 6 حروف على الأقل ومتطابقة في الحقلين.', 'The password must be at least 6 characters and match in both fields.'));
        return;
      }
      function insertProfile(token) {
        api('POST', '/rest/v1/lawyers', body, function (st) {
          if (btn) { btn.disabled = false; btn.innerHTML = T('إرسال الملف للمراجعة', 'Submit the profile for review'); }
          if (st === 201 || st === 200 || st === 204) {
            $('regForm').innerHTML = '<div class="form-msg ok" style="display:block">' +
              ((state.lang === 'ar') ? '<b>تم إنشاء حسابك وإرسال ملفك للمراجعة.</b><br>هنراجعه يدويًا، ولو اتقبل هيظهر في دليل المحامين. تقدر تدخل <a href="console.html">لوحة المحامي</a> بنفس البريد وكلمة السر من دلوقتي.'
                  : '<b>Your account is created and your profile is submitted for review.</b><br>It will be reviewed by hand and published once approved. You can sign in to the <a href="console.html">lawyer console</a> with the same email and password now.') + '</div>';
          } else {
            msg(box, 'err', T('حصل خطأ أثناء إرسال الملف. جرّب تاني.', 'Something went wrong while submitting. Try again.'));
          }
        }, token);
      }
      api('POST', '/auth/v1/signup', { email: email, password: pass }, function (st, d) {
        if (st === 200 && d && d.access_token) {
          body.user_id = d.user.id;
          insertProfile(d.access_token);
        } else {
          api('POST', '/auth/v1/token?grant_type=password', { email: email, password: pass }, function (st2, d2) {
            if (st2 === 200 && d2 && d2.access_token) {
              body.user_id = d2.user.id;
              insertProfile(d2.access_token);
            } else {
              if (btn) { btn.disabled = false; btn.innerHTML = T('إرسال الملف للمراجعة', 'Submit the profile for review'); }
              msg(box, 'err', T('البريد ده مستخدم قبل كده بكلمة سر تانية. جرّب تدخل من لوحة المحامي أو استخدم بريد تاني.', 'This email is already used with a different password. Sign in from the lawyer console or use another email.'));
            }
          });
        }
      });
      return;
      api('POST', '/rest/v1/lawyers', body, function (st) {
        if (btn) { btn.disabled = false; btn.innerHTML = T('إرسال الملف للمراجعة', 'Submit the profile for review'); }
        if (st === 201 || st === 200 || st === 204) {
          $('regForm').innerHTML = '<div class="form-msg ok" style="display:block">' +
            ((state.lang === 'ar') ? '<b>تم إرسال ملفك للمراجعة.</b><br>هنراجعه يدويًا، ولو اتقبل هيظهر في دليل المحامين. مش بنشر أي ملف قبل المراجعة.'
                : '<b>Your profile has been submitted for review.</b><br>It will be reviewed by hand and published in the directory once approved. Nothing is published before review.') + '</div>';
        } else if (st === 401 || st === 403) {
          msg(box, 'err', T('التسجيل مش مسموح دلوقتي. تواصل مع الإدارة.', 'Registration is not allowed right now. Please contact the administration.'));
        } else {
          msg(box, 'err', T('حصل خطأ أثناء الإرسال. تأكد إن تاريخ العضوية ساري وجرّب تاني.', 'Something went wrong. Check that the membership date is valid and try again.'));
        }
      });
    }

    next();
    return false;
  }

  /* ---------- admin ---------- */
  function adminToken() {
    try { return localStorage.getItem('fanar_admin'); } catch (e) { return null; }
  }

  function initAdmin() {
    var login = $('loginBtn');
    if (!login) return;
    var t = adminToken();
    if (t) { state.adminToken = t; showPanel(); refreshSession(); }
    login.onclick = function () {
      var email = $('adminEmail').value, pass = $('adminPass').value;
      if (!email || !pass) return;
      login.disabled = true;
      api('POST', '/auth/v1/token?grant_type=password', { email: email, password: pass }, function (st, data) {
        login.disabled = false;
        if (st === 200 && data && data.access_token) {
          state.adminToken = data.access_token;
          saveSession(data);
          showPanel();
        } else {
          msg($('loginMsg'), 'err', state.lang === 'ar' ? 'البريد أو كلمة السر غير صحيحة.' : 'Wrong email or password.');
        }
      });
    };
    var lo = $('logoutBtn');
    if (lo) lo.onclick = function () {
      clearSession();
      $('panelBox').style.display = 'none';
      $('loginBox').style.display = 'block';
    };
    var tabs = $('tabs');
    if (tabs) {
      var btns = tabs.getElementsByTagName('button');
      for (var i = 0; i < btns.length; i++) {
        btns[i].onclick = function () {
          var all = tabs.getElementsByTagName('button');
          for (var j = 0; j < all.length; j++) all[j].className = '';
          this.className = 'on';
          state.adminStatus = this.getAttribute('data-status');
          loadAdmin();
        };
      }
    }
  }

  function showPanel() {
    $('loginBox').style.display = 'none';
    $('panelBox').style.display = 'block';
    var w = $('whoAmI');
    if (w) w.innerHTML = state.lang === 'ar' ? 'مسجل الدخول كأدمن' : 'Signed in as administrator';
    loadAdmin();
  }

  function loadAdmin() {
    var box = $('adminList');
    if (!box) return;
    var ar = state.lang === 'ar';
    box.innerHTML = '<p class="loading">' + (T('بيتم التحميل...', 'Loading...')) + '</p>';
    if (state.adminStatus === 'news') {
      var h = '<div class="form-card" style="margin-bottom:18px"><div class="field"><label>' + (T('عنوان الخبر', 'Title')) + '</label><input type="text" id="nwTitle"></div>' +
        '<div class="field"><label>' + (T('نص الخبر', 'Body')) + '</label><textarea id="nwBody"></textarea></div>' +
        '<button class="btn btn-gold btn-sm" type="button" id="nwSave">' + (T('نشر الخبر', 'Publish')) + '</button></div><div id="nwList"></div>';
      box.innerHTML = h;
      api('GET', '/rest/v1/news?select=id,title,body,created_at&order=created_at.desc&limit=30', null, function (st, d) {
        var l = $('nwList');
        if (st !== 200 || !d || !d.length) { l.innerHTML = '<div class="empty">' + (T('مفيش أخبار.', 'No news.')) + '</div>'; return; }
        var out = '';
        for (var i = 0; i < d.length; i++) out += '<div class="req"><h3>' + esc(d[i].title) + '</h3><p class="small">' + esc((d[i].created_at || '').slice(0, 10)) + '</p><p>' + esc(d[i].body || '') + '</p></div>';
        l.innerHTML = out;
      }, state.adminToken);
      $('nwSave').onclick = function () {
        var t = $('nwTitle').value, b = $('nwBody').value;
        if (!t) return;
        api('POST', '/rest/v1/news', { title: t, body: b, published: true }, function (st) {
          if (st === 201 || st === 200) loadAdmin();
        }, state.adminToken);
      };
      return;
    }
    if (state.adminStatus === 'plans') {
      var ph = '<div class="form-card" style="margin-bottom:18px">';
      ph += '<h3 style="margin:0 0 6px">' + (T('الباقات', 'Plans')) + '</h3>';
      ph += '<p class="small" style="margin:0 0 12px">' + (ar
        ? 'التفعيل يدوي من هنا. مفيش دفع جوه الموقع ومفيش أسعار معروضة.'
        : 'Activation is manual from here. There is no payment inside the site and no prices are shown.') + '</p>';
      ph += '<dl style="margin:0">';
      ph += '<dt>' + (T('المجاني', 'Free')) + '</dt><dd>' + (ar
        ? 'ملف منشور في الدليل، استقبال طلبات الجمهور، متابعة قضية بكود، تنبيهات الجلسات في اللوحة.'
        : 'Published directory profile, public requests, case tracking by code, hearing alerts in the console.') + '</dd><br>';
      ph += '<dt>' + (T('pro', 'pro')) + '</dt><dd>' + (ar
        ? 'كل حاجة في المجاني + أولوية في ترتيب الدليل (بدون ترتيب مدفوع داخل نتائج البحث) + صندوق مستندات أوسع + تنبيهات ntfy على الموبايل + مساحة أكبر لتوثيق الخبرة.'
        : 'Everything in Free plus earlier placement in the directory list (no paid ranking inside search results), a larger document box, mobile ntfy alerts, and more room for expertise documentation.') + '</dd>';
      ph += '</dl></div>';
      box.innerHTML = ph + '<div id="planList"><p class="loading">' + (T('بيتم التحميل...', 'Loading...')) + '</p></div>';
      api('GET', '/rest/v1/lawyers?select=id,full_name,plan,status,created_at&order=created_at.desc', null, function (st, data) {
        var l = $('planList');
        if (!l) return;
        if (st !== 200 || !data) { l.innerHTML = '<div class="empty">' + (T('انتهت الجلسة. سجّل الدخول تاني.', 'Session expired. Please sign in again.')) + '</div>'; return; }
        if (!data.length) { l.innerHTML = '<div class="empty">' + (T('مفيش محامين مسجلين لسه.', 'No registered lawyers yet.')) + '</div>'; return; }
        var h = '';
        for (var i = 0; i < data.length; i++) {
          var r = data[i];
          var stat = r.status === 'approved' ? (T('منشور', 'published')) : r.status === 'pending' ? (T('بانتظار المراجعة', 'pending')) : ((state.lang === 'ar') ? r.status : r.status);
          h += '<div class="req"><div class="req-head"><h3>' + esc(r.full_name || '—') + '</h3><span class="when">' + esc(stat) + '</span></div>';
          h += '<div class="actions"><label class="small" for="pl_' + esc(r.id) + '" style="margin-left:8px">' + (T('الباقة', 'Plan')) + '</label> ';
          h += '<select class="lang-sel" id="pl_' + esc(r.id) + '" data-plan-sel="' + esc(r.id) + '">';
          h += '<option value="free"' + ((r.plan || 'free') === 'free' ? ' selected' : '') + '>free</option>';
          h += '<option value="pro"' + (r.plan === 'pro' ? ' selected' : '') + '>pro</option>';
          h += '</select></div></div>';
        }
        l.innerHTML = h;
        var sels = l.querySelectorAll('select[data-plan-sel]');
        for (var k = 0; k < sels.length; k++) sels[k].onchange = function () { setPlan(this.getAttribute('data-plan-sel'), this.value); };
      }, state.adminToken);
      return;
    }
    if (state.adminStatus === 'survey') {
      /* Survey: aggregated counts from the security-definer function, plus the
         reasons, self-nominations (with phones) and recommendations, admin only. */
      box.innerHTML = '<p class="loading">' + T('بيتم التحميل...', 'Loading...') + '</p>';
      var counts = { yes: 0, no: 0, uyes: 0, uno: 0, nominees: 0 };
      function paintSurvey() {
        var h = '<div class="stats-row">' +
          '<div class="stat"><b>' + (counts.yes || 0) + '</b><span>' + T('أوافق على المبادرة', 'Approved the initiative') + '</span></div>' +
          '<div class="stat"><b>' + (counts.no || 0) + '</b><span>' + T('لا أوافق', 'Did not approve') + '</span></div>' +
          '<div class="stat"><b>' + (counts.uyes || 0) + '</b><span>' + T('نافع للمحامين: نعم', 'Useful for lawyers: yes') + '</span></div>' +
          '<div class="stat"><b>' + (counts.uno || 0) + '</b><span>' + T('نافع للمحامين: لا', 'Useful for lawyers: no') + '</span></div>' +
          '<div class="stat"><b>' + (counts.nominees || 0) + '</b><span>' + T('مرشحون للانضمام', 'Nominated themselves') + '</span></div>' +
          '<div class="stat"><b>' + (counts.visits || 0) + '</b><span>' + T('زيارات آخر ٣٠ يوم', 'Visits, last 30 days') + '</span></div>' +
          '</div>';
        h += '<h3 class="adm-h">' + T('مرشحون للانضمام', 'Self-nominations') + '</h3>' + '<div id="svNomBox"><p class="loading">' + T('بيتم التحميل...', 'Loading...') + '</p></div>';
        h += '<h3 class="adm-h">' + T('أسباب التصويت', 'Vote reasons') + '</h3>' + '<div id="svWhyBox"><p class="loading">' + T('بيتم التحميل...', 'Loading...') + '</p></div>';
        h += '<h3 class="adm-h">' + T('ترشيحات «محامي تعرفه»', 'Lawyer recommendations') + '</h3>' + '<div id="svRecBox"><p class="loading">' + T('بيتم التحميل...', 'Loading...') + '</p></div>';
        box.innerHTML = h;
        loadRows('survey_nominee', 'svNomBox', true);
        loadRows('survey_reason', 'svWhyBox', false);
        loadRows('survey_recommend', 'svRecBox', false);
      }
      function loadRows(kind, target, withPhone) {
        api('GET', '/rest/v1/requests?select=*&kind=eq.' + kind + '&order=created_at.desc&limit=200', null, function (st, rows) {
          var el = document.getElementById(target);
          if (!el) return;
          if (st !== 200 || !rows) { el.innerHTML = '<div class="empty">' + T('تعذر التحميل.', 'Could not load.') + '</div>'; return; }
          if (!rows.length) { el.innerHTML = '<div class="empty">' + T('مفيش حاجة لسه.', 'Nothing yet.') + '</div>'; return; }
          var h = '', i, r;
          for (i = 0; i < rows.length; i++) {
            r = rows[i];
            h += '<div class="req"><div class="req-head"><h3>' + esc(r.name || r.status || '—') + '</h3>' +
              '<span class="when">' + esc((r.created_at || '').slice(0, 16).replace('T', ' ')) + '</span></div>' +
              '<dl><dt>' + T('النوع', 'Type') + '</dt><dd>' + esc(r.kind) + '</dd>';
            if (r.specialty) h += '<br><dt>' + T('التخصص', 'Specialisation') + '</dt><dd>' + esc(r.specialty) + '</dd>';
            if (r.governorate) h += '<br><dt>' + T('المحافظة', 'Governorate') + '</dt><dd>' + esc(r.governorate) + '</dd>';
            if (withPhone && r.phone) h += '<br><dt>' + T('التليفون', 'Phone') + '</dt><dd><a href="tel:' + esc(r.phone) + '">' + esc(r.phone) + '</a></dd>';
            if (r.body) h += '<br><dt>' + T('النص', 'Text') + '</dt><dd>' + esc(r.body) + '</dd>';
            h += '</dl></div>';
          }
          el.innerHTML = h;
        }, state.adminToken);
      }
      api('POST', '/rest/v1/rpc/seru_survey_counts', {}, function (st, d) {
        if (st === 200 && d) {
          var row = (d instanceof Array) ? d[0] : d;
          if (row) counts = row;
        }
        var from = new Date();
        from.setDate(from.getDate() - 29);
        var iso = from.toISOString().slice(0, 10);
        api('GET', '/rest/v1/page_views?select=hits&day=gte.' + iso, null, function (st2, rows) {
          var total = 0, i;
          if (st2 === 200 && rows) for (i = 0; i < rows.length; i++) total += (rows[i].hits || 0);
          counts.visits = total;
          paintSurvey();
        }, state.adminToken);
      }, state.adminToken);
      return;
    }
    if (state.adminStatus === 'training') {
      /* Requests are insert-only for this admin account, so a status change is a new row:
         kind='training_status', name=<request id>, status=<new|matched|closed|hidden>. */
      api('GET', '/rest/v1/requests?select=*&kind=in.(training,training_status)&order=created_at.asc&limit=500', null, function (st, data) {
        if (st !== 200 || !data) { box.innerHTML = '<div class="empty">' + (T('تعذر تحميل طلبات التدريب.', 'Could not load the training requests.')) + '</div>'; return; }
        var apps = [], marks = {}, i, r;
        for (i = 0; i < data.length; i++) {
          r = data[i];
          if (r.kind === 'training') apps.push(r);
          else if (r.kind === 'training_status' && r.name) marks[r.name] = r.status || '';
        }
        var trLabel = function (v) {
          if (v === 'matched') return T('تم التوصيل', 'Connected');
          if (v === 'closed') return T('مغلق', 'Closed');
          if (v === 'hidden') return T('مخفي', 'Hidden');
          return T('جديد', 'New');
        };
        var counts = { 'new': 0, matched: 0, closed: 0 };
        var shown = [], k;
        for (i = 0; i < apps.length; i++) {
          k = marks[apps[i].id] || 'new';
          if (k === 'hidden') continue;
          shown.push({ r: apps[i], k: k });
          if (counts[k] === undefined) counts[k] = 0;
          counts[k]++;
        }
        var h = '<p class="small" style="margin:0 0 14px">' + (T('طلبات التدريب', 'Training requests')) + ': ' +
          T('جديد', 'new') + ' ' + (counts['new'] || 0) + ' · ' + T('تم التوصيل', 'connected') + ' ' + (counts.matched || 0) + ' · ' + T('مغلق', 'closed') + ' ' + (counts.closed || 0) + '</p>';
        if (!shown.length) { box.innerHTML = h + '<div class="empty">' + (T('مفيش طلبات تدريب لسه.', 'No training requests yet.')) + '</div>'; return; }
        for (i = 0; i < shown.length; i++) {
          var rr = shown[i].r, stt = shown[i].k;
          h += '<div class="req"><div class="req-head"><h3>' + esc(rr.name || '—') + '</h3><span class="when">' + esc((rr.created_at || '').slice(0, 16).replace('T', ' ')) + '</span></div>';
          h += '<dl><dt>' + (T('الحالة', 'Status')) + '</dt><dd><span class="badge' + (stt === 'matched' ? ' badge-gold' : '') + '">' + esc(trLabel(stt)) + '</span></dd><br>';
          h += '<dt>' + (T('التواصل', 'Contact')) + '</dt><dd>' + esc(rr.phone || '') + (rr.email ? ' / ' + esc(rr.email) : '') + '</dd><br>';
          h += '<dt>' + (T('المحافظة', 'Governorate')) + '</dt><dd>' + esc(govLabel(rr.governorate)) + '</dd><br>';
          h += '<dt>' + (T('التخصص', 'Specialisation')) + '</dt><dd>' + esc(specLabel(rr.specialty)) + '</dd><br>';
          h += '<dt>' + (T('التفاصيل', 'Details')) + '</dt><dd>' + esc(rr.body || '') + '</dd></dl>';
          h += '<div class="actions">';
          h += '<button class="btn btn-ghost btn-sm" data-tstat="new" data-id="' + esc(rr.id) + '">' + T('جديد', 'New') + '</button> ';
          h += '<button class="btn btn-dark btn-sm" data-tstat="matched" data-id="' + esc(rr.id) + '">' + T('تم التوصيل', 'Connected') + '</button> ';
          h += '<button class="btn btn-ghost btn-sm" data-tstat="closed" data-id="' + esc(rr.id) + '">' + T('مغلق', 'Closed') + '</button> ';
          h += '<button class="btn btn-ghost btn-sm" data-tstat="hidden" data-id="' + esc(rr.id) + '">' + T('إخفاء', 'Hide') + '</button>';
          h += '</div></div>';
        }
        box.innerHTML = h;
        var bs = box.querySelectorAll('button[data-tstat]');
        for (var b = 0; b < bs.length; b++) bs[b].onclick = function () { setTrainingStatus(this.getAttribute('data-id'), this.getAttribute('data-tstat')); };
      }, state.adminToken);
      return;
    }
    if (state.adminStatus === 'requests') {
      api('GET', '/rest/v1/requests?select=*&kind=neq.training&order=created_at.desc&limit=100', null, function (st, data) {
        if (st !== 200 || !data) { box.innerHTML = '<div class="empty">' + (T('تعذر تحميل الطلبات. لو الجلسة قديمة سجّل خروج وادخل تاني.', 'Could not load requests. If the session is old, sign out and sign in again.')) + '</div>'; return; }
        if (!data.length) { box.innerHTML = '<div class="empty">' + (T('مفيش طلبات.', 'No requests.')) + '</div>'; return; }
        var h = '';
        for (var i = 0; i < data.length; i++) {
          var r = data[i];
          h += '<div class="req"><div class="req-head"><h3>' + esc(r.name || '—') + '</h3><span class="when">' + esc((r.created_at || '').slice(0, 16).replace('T', ' ')) + '</span></div>';
          h += '<dl><dt>' + (T('النوع', 'Type')) + '</dt><dd>' + esc(r.kind) + '</dd><br>';
          h += '<dt>' + (T('التواصل', 'Contact')) + '</dt><dd>' + esc(r.phone || '') + (r.email ? ' / ' + esc(r.email) : '') + '</dd><br>';
          h += '<dt>' + (T('التخصص', 'Specialisation')) + '</dt><dd>' + esc(specLabel(r.specialty)) + '</dd><br>';
          h += '<dt>' + (T('المحافظة', 'Governorate')) + '</dt><dd>' + esc(govLabel(r.governorate)) + '</dd><br>';
          h += '<dt>' + (T('الاستعجال', 'Urgency')) + '</dt><dd>' + esc(r.urgency || '') + '</dd><br>';
          h += '<dt>' + (T('الطلب', 'Request')) + '</dt><dd>' + esc(r.body || '') + '</dd></dl></div>';
        }
        box.innerHTML = h;
      }, state.adminToken);
      return;
    }
    api('GET', '/rest/v1/lawyers?select=*&order=created_at.desc', null, function (st, data) {
      if (st !== 200 || !data) {
        box.innerHTML = '<div class="empty">' + (T('انتهت الجلسة. سجّل الدخول تاني.', 'Session expired. Please sign in again.')) + '</div>';
        return;
      }
      var counts = { pending: 0, approved: 0, rejected: 0, hidden: 0 };
      var i;
      for (i = 0; i < data.length; i++) if (counts[data[i].status] !== undefined) counts[data[i].status]++;
      if ($('cPending')) $('cPending').innerHTML = '(' + counts.pending + ')';
      if ($('cApproved')) $('cApproved').innerHTML = '(' + counts.approved + ')';
      if ($('cRejected')) $('cRejected').innerHTML = '(' + counts.rejected + ')';
      if ($('cHidden')) $('cHidden').innerHTML = '(' + counts.hidden + ')';
      var html = '';
      for (i = 0; i < data.length; i++) {
        var l = data[i];
        if (l.status !== state.adminStatus) continue;
        html += '<div class="req">';
        html += '<div class="req-head"><h3>' + esc(l.full_name) + '</h3><span class="when">' + esc((l.created_at || '').slice(0, 10)) + '</span></div>';
        html += '<dl>';
        html += '<dt>' + (T('رقم القيد', 'Bar no.')) + '</dt><dd>' + esc(l.bar_number || '—') + '</dd><br>';
        html += '<dt>' + (T('رقم السجل', 'Register')) + '</dt><dd>' + esc(l.bar_record || '—') + '</dd><br>';
        html += '<dt>' + (T('سنة القيد', 'Bar year')) + '</dt><dd>' + esc(l.bar_year || '—') + '</dd><br>';
        html += '<dt>' + (T('انتهاء العضوية', 'Membership expiry')) + '</dt><dd>' + esc(l.bar_expiry || '—') + '</dd><br>';
        html += '<dt>' + (T('التخصص', 'Specialisation')) + '</dt><dd>' + esc(specLabel(l.specialty)) + '</dd><br>';
        html += '<dt>' + (T('المحافظة', 'Governorate')) + '</dt><dd>' + esc(govLabel(l.governorate)) + '</dd><br>';
        html += '<dt>' + (T('المكتب', 'Office')) + '</dt><dd>' + esc(l.office_name || '—') + ' — ' + esc(l.address || '') + '</dd><br>';
        html += '<dt>' + (T('التواصل', 'Contact')) + '</dt><dd>' + esc(l.phone || '') + (l.whatsapp ? ' / ' + esc(l.whatsapp) : '') + (l.email ? ' / ' + esc(l.email) : '') + '</dd><br>';
        html += '<dt>' + (T('النبذة', 'Biography')) + '</dt><dd>' + esc(l.bio || '—') + '</dd>';
        if (l.cases_summary) html += '<br><dt>' + (T('قضايا', 'Cases')) + '</dt><dd>' + esc(l.cases_summary) + '</dd>';
        html += '</dl>';
        html += '<ul class="doc-list">';
        if (l.bar_card_path) html += '<li>' + (T('كارنيه العضوية: ', 'Bar card: ')) + '<a href="#" data-doc="' + esc(l.bar_card_path) + '">' + (T('فتح', 'Open')) + '</a></li>';
        if (l.tax_card_path) html += '<li>' + (T('البطاقة الضريبية: ', 'Tax card: ')) + '<a href="#" data-doc="' + esc(l.tax_card_path) + '">' + (T('فتح', 'Open')) + '</a></li>';
        if (l.case_docs && l.case_docs.length) {
          for (var c = 0; c < l.case_docs.length; c++) {
            html += '<li>' + (T('مستند قضية: ', 'Case doc: ')) + '<a href="#" data-doc="' + esc(l.case_docs[c]) + '">' + (T('فتح', 'Open')) + '</a></li>';
          }
        }
        html += '</ul>';
        html += '<div class="actions">';
        html += '<span class="badge" style="margin-left:8px">' + (T('الباقة: ', 'Plan: ')) + esc(l.plan || 'free') + '</span> ';
        html += '<button class="btn btn-ghost btn-sm" data-plan="' + (l.plan === 'pro' ? 'free' : 'pro') + '" data-id="' + esc(l.id) + '">' + (l.plan === 'pro' ? (T('إرجاع للمجاني', 'Set to free')) : (T('تفعيل pro', 'Activate pro'))) + '</button>';
        if (l.status !== 'approved') html += '<button class="btn btn-dark btn-sm" data-act="approved" data-id="' + esc(l.id) + '">' + (T('موافقة ونشر', 'Approve and publish')) + '</button>';
        if (l.status !== 'hidden') html += '<button class="btn btn-ghost btn-sm" data-act="hidden" data-id="' + esc(l.id) + '">' + (T('إخفاء', 'Hide')) + '</button>';
        if (l.status !== 'rejected') html += '<button class="btn btn-ghost btn-sm" data-act="rejected" data-id="' + esc(l.id) + '">' + (T('رفض', 'Reject')) + '</button>';
        html += '</div></div>';
      }
      box.innerHTML = html || ('<div class="empty">' + (T('مفيش ملفات في القسم ده.', 'No profiles in this section.')) + '</div>');
      var plans = box.querySelectorAll('button[data-plan]');
      for (var pp = 0; pp < plans.length; pp++) plans[pp].onclick = function () { setPlan(this.getAttribute('data-id'), this.getAttribute('data-plan')); };
      var acts = box.querySelectorAll('button[data-act]');
      for (var a = 0; a < acts.length; a++) acts[a].onclick = function () { setStatus(this.getAttribute('data-id'), this.getAttribute('data-act')); };
      var docs = box.querySelectorAll('a[data-doc]');
      for (var d = 0; d < docs.length; d++) docs[d].onclick = function () { openDoc(this.getAttribute('data-doc')); return false; };
    }, state.adminToken);
  }

  function setStatus(id, status) {
    api('PATCH', '/rest/v1/lawyers?id=eq.' + encodeURIComponent(id), { status: status }, function (st) {
      if (st === 204 || st === 200) loadAdmin();
      else alert(state.lang === 'ar' ? 'تعذر تنفيذ الإجراء.' : 'The action failed.');
    }, state.adminToken);
  }

  function setTrainingStatus(id, status) {
    api('POST', '/rest/v1/requests', { kind: 'training_status', name: id, status: status }, function (st) {
      if (st === 201 || st === 200 || st === 204) loadAdmin();
      else alert(state.lang === 'ar' ? 'تعذر تحديث حالة الطلب.' : 'Could not update the request status.');
    }, state.adminToken);
  }

  function setPlan(id, plan) {
    api('PATCH', '/rest/v1/lawyers?id=eq.' + encodeURIComponent(id), { plan: plan }, function (st) {
      if (st === 204 || st === 200) loadAdmin();
      else alert(state.lang === 'ar' ? 'تعذر تنفيذ الإجراء.' : 'The action failed.');
    }, state.adminToken);
  }

  function openDoc(path) {
    var x = new XMLHttpRequest();
    x.open('POST', SB + '/storage/v1/object/sign/lawyer-docs/' + path, true);
    x.setRequestHeader('apikey', KEY);
    x.setRequestHeader('Authorization', 'Bearer ' + state.adminToken);
    x.setRequestHeader('Content-Type', 'application/json');
    x.onreadystatechange = function () {
      if (x.readyState !== 4) return;
      if (x.status === 200) {
        var d = null;
        try { d = JSON.parse(x.responseText); } catch (e) {}
        if (d && d.signedURL) window.open(SB + '/storage/v1' + d.signedURL, '_blank');
      } else {
        alert(state.lang === 'ar' ? 'تعذر فتح المستند.' : 'Could not open the document.');
      }
    };
    x.send(JSON.stringify({ expiresIn: 3600 }));
  }

  /* ---------- assessment ---------- */
  function initAssess() {
    var wrap = $('assessTypes');
    if (!wrap) return;
    var btns = wrap.getElementsByTagName('button');
    for (var i = 0; i < btns.length; i++) {
      btns[i].onclick = function () {
        var all = wrap.getElementsByTagName('button');
        for (var j = 0; j < all.length; j++) all[j].className = '';
        this.className = 'on';
        state.assess = this.getAttribute('data-type');
        renderAssess(state.assess);
      };
    }
    var d = $('eventDate');
    if (d) d.onchange = renderDate;
  }

  function renderAssess(type) {
    var data = ASSESS[type];
    if (!data) return;
    var t = data[state.lang];
    var out = $('assessOut');
    if (!out) return;
    $('assessTitle').innerHTML = esc(t.title);
    var docs = '';
    for (var i = 0; i < t.docs.length; i++) docs += '<li>' + esc(t.docs[i]) + '</li>';
    $('assessDocs').innerHTML = docs;
    $('assessMeta').innerHTML = '<div><b>' + (state.lang === 'ar' ? 'المدة المتوقعة: ' : 'Expected timeline: ') + '</b>' + esc(t.duration) + '</div>' +
      '<div><b>' + (state.lang === 'ar' ? 'الجهة: ' : 'Authority: ') + '</b>' + esc(t.authority) + '</div>';
    $('assessFirst').innerHTML = esc(t.first);
    out.className = 'assess-out show';
  }

  function renderDate() {
    var d = $('eventDate');
    var out = $('dateOut');
    if (!d || !out || !d.value) { if (out) out.innerHTML = ''; return; }
    var parts = d.value.split('-');
    var then = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
    var now = new Date();
    var days = Math.floor((now.getTime() - then.getTime()) / 86400000);
    var ar = state.lang === 'ar';
    if (days < 0) {
      out.innerHTML = T('التاريخ ده في المستقبل.', 'That date is in the future.');
      return;
    }
    var months = Math.floor(days / 30);
    out.innerHTML = (T('فات على التاريخ ده ', 'Time since that date: ')) + '<b>' + days + '</b> ' +
      (T('يوم', 'days')) + ' (≈ ' + months + (T(' شهر', ' months')) + '). ' +
      (T('كل يوم بيعدّي ممكن يأثر على موقفك — اسأل محامي متخصص بسرعة.', 'Every day can affect your position — speak to a specialised lawyer soon.'));
  }

  /* ---------- case route ---------- */
  function countryName(code) {
    for (var i = 0; i < COUNTRIES.length; i++) if (COUNTRIES[i][0] === code) return state.lang === 'ar' ? COUNTRIES[i][1] : COUNTRIES[i][2];
    return code || '';
  }

  function initRoute() {
    var btn = $('routeBtn');
    if (!btn) return;
    btn.onclick = function () { buildRoute(); };
  }

  function buildRoute() {
    var ar = state.lang === 'ar';
    var out = $('routeOut');
    if (!out) return;
    var flagSel = $('flag');
    var flagCode = flagSel ? flagSel.value : 'PA';
    var portSel = $('port');
    var portId = portSel ? portSel.value : 'alexandria';
    var portName = '', portCountry = '';
    for (var i = 0; i < PORTS.length; i++) {
      if (PORTS[i][0] === portId) { portName = (state.lang === 'ar') ? PORTS[i][1] : PORTS[i][2]; portCountry = PORTS[i][3]; }
    }
    var ownerCode = $('ownerCountry') ? $('ownerCountry').value : 'EG';
    var caseType = $('routeCase') ? $('routeCase').value : 'injury';

    out.innerHTML = '<p class="loading">' + (T('بيتم تجهيز المسار...', 'Building the route...')) + '</p>';

    var roles = [
      { key: 'flag', code: flagCode, title: T('دولة العلم', 'Flag state'), where: countryName(flagCode),
        text: T('سلطة العلم البحري والقضاء المختص هناك، لو العقد أو القانون بيسمح بكده.',
                'The maritime administration of the flag state and the competent courts there, where the contract or the law allows it.') },
      { key: 'port', code: portCountry, title: T('دولة الميناء', 'Port state'), where: portName + (portCountry ? ' — ' + countryName(portCountry) : ''),
        text: T('سلطات الميناء وتفتيش العمل البحري والقضاء المحلي، وتقدر تقدم شكوى هناك.',
                'The port authorities, the maritime labour inspection and the local courts, and you can lodge a complaint there.') },
      { key: 'owner', code: ownerCode, title: T('بلد المالك أو المشغّل', 'Owner / operator country'), where: countryName(ownerCode),
        text: T('قضاء موطن المالك أو المشغّل، والتحكيم لو العقد فيه شرط تحكيم.',
                'The courts of the owner or operator, and arbitration where the contract has an arbitration clause.') }
    ];

    var got = 0;
    var results = [];
    function done() {
      got++;
      if (got < roles.length) return;
      var h = '<div class="cards">';
      for (var k = 0; k < roles.length; k++) {
        var role = roles[k];
        var lawyers = results[k] || [];
        h += '<div class="card" style="width:31%">';
        h += '<h3>' + esc(role.title) + '</h3>';
        h += '<p class="small" style="margin:0 0 8px">' + esc(role.where) + '</p>';
        h += '<p>' + esc(role.text) + '</p>';
        if (lawyers.length) {
          h += '<p class="small" style="margin:10px 0 4px"><b>' + (T('محامون مسجلون: ', 'Registered lawyers: ')) + '</b></p><ul style="margin:0;padding:0 18px 0 0">';
          for (var q = 0; q < lawyers.length; q++) {
            h += '<li><a href="lawyer.html?id=' + encodeURIComponent(lawyers[q].id) + '">' + esc(lawyers[q].full_name) + '</a></li>';
          }
          h += '</ul>';
        } else {
          h += '<p class="small" style="margin:10px 0 0">' + (T('مفيش محامين مسجلين في البلد دي لسه.', 'No lawyers registered in this country yet.')) + '</p>';
        }
        h += '</div>';
      }
      h += '</div>';

      var t = ASSESS[caseType] ? (ASSESS[caseType][state.lang] || ASSESS[caseType].en) : null;
      if (t) {
        h += '<div class="panel"><h2 style="margin-top:0">' + (T('المستندات المطلوبة', 'Documents required')) + '</h2><ul>';
        for (var d = 0; d < t.docs.length; d++) h += '<li>' + esc(t.docs[d]) + '</li>';
        h += '</ul></div>';
      }

      h += '<div class="panel"><h2 style="margin-top:0">' + (T('ترتيب الخطوات', 'Order of the steps')) + '</h2><ol>';
      var steps = [
        T('وثّق الواقعة فورًا: صور، تقرير الحادث، بيانات الشهود، وأي مراسلة مع الشركة.',
          'Document the event immediately: photos, the accident report, witness details and any correspondence with the company.'),
        T('جمّع المستندات الأساسية: العقد، كتاب البحار، جواز السفر، وإثبات الأجر.',
          'Collect the core documents: the contract, the seaman\u2019s book, the passport and proof of wage.'),
        T('اقرا شرط القانون والتحكيم في العقد عشان تحدد الجهة الأنسب.',
          'Read the law and arbitration clause in the contract to identify the most suitable forum.'),
        T('كلّم محامي في البلد الأنسب (العلم أو الميناء أو موطن المالك) واتفق على الأتعاب معاه مباشرة.',
          'Speak to a lawyer in the most suitable country (flag, port or the owner\u2019s home) and agree the fee with them directly.'),
        T('ابعت مطالبة مكتوبة للشركة أو المالك واحتفظ بنسخة وتاريخ الإرسال.',
          'Send a written demand to the company or the owner and keep a copy with the date it was sent.')
      ];
      for (var st = 0; st < steps.length; st++) h += '<li>' + esc(steps[st]) + '</li>';
      h += '</ol></div>';

      out.innerHTML = h;
    }

    for (var j = 0; j < roles.length; j++) {
      (function (role, index) {
        if (!role.code) { results[index] = []; done(); return; }
        api('GET', '/rest/v1/lawyers_public?select=id,full_name,office_name&country=eq.' + encodeURIComponent(role.code) + '&order=full_name.asc', null, function (st, data) {
          results[index] = (st === 200 && data) ? data : [];
          done();
        });
      })(roles[j], j);
    }
  }

  /* ---------- request ---------- */
  function initRequest() {
    var f = $('reqForm');
    if (!f) return;
    f.onsubmit = function (ev) {
      if (ev && ev.preventDefault) ev.preventDefault();
      var ar2 = state.lang === 'ar';
      var box = $('reqMsg');
      var name = $('rName').value, phone = $('rPhone').value, body = $('rBody').value;
      if (!name || !phone || !body) { msg(box, 'err', ar2 ? 'محتاج الاسم والرقم ووصف المشكلة.' : 'Name, number and a description are required.'); return false; }
      if (!configured) { msg(box, 'err', ar2 ? 'الخدمة مش متوصلة لسه.' : 'The service is not connected yet.'); return false; }
      var btn = $('rSubmit');
      btn.disabled = true;
      var kind = 'lawyer';
      var km = /[?&]kind=([a-z]+)/.exec(window.location.search);
      if (km) kind = km[1];
      api('POST', '/rest/v1/requests', {
        kind: kind, name: name, phone: phone,
        governorate: $('rGov').value, specialty: $('rSpec').value,
        urgency: $('rUrgency').value, body: body
      }, function (st) {
        btn.disabled = false;
        if (st === 201 || st === 200 || st === 204) {
          f.innerHTML = '<div class="form-msg ok" style="display:block">' + (ar2 ? '<b>تم إرسال طلبك.</b><br>هنراجعه ونوصّله للمحامين المناسبين. سرو مش وسيط ومفيش أي عمولة.' : '<b>Your request was sent.</b><br>It will be reviewed and passed to suitable lawyers. SERU is not an intermediary and takes no commission.') + '</div>';
        } else {
          msg(box, 'err', ar2 ? 'تعذر إرسال الطلب. جرّب تاني.' : 'Could not send the request. Try again.');
        }
      });
      return false;
    };
  }

  /* ---------- calculator ---------- */
  function initCalculator() {
    var b = $('cCalc');
    if (!b) return;
    b.onclick = function () {
      var ar2 = state.lang === 'ar';
      var num = function (id) { var e = $(id); return e && e.value ? parseFloat(e.value) : 0; };
      var wage = num('cWage'), months = num('cMonths'), dis = num('cDisability'),
          treat = num('cTreatment'), costs = num('cCosts'), years = num('cYears');
      var dues = wage * months;
      var treatPay = wage * treat * 0.5;
      var disAmt = wage * (dis / 100) * 12 * 3;
      var service = wage * years * 0.5;
      var total = dues + treatPay + disAmt + service + costs;
      var fmt = function (n) { return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
      $('cOut').innerHTML = '<div class="panel"><h3 style="margin-top:0">' + (ar2 ? 'التقدير' : 'The estimate') + '</h3><ul class="kv">' +
        '<li><b>' + (ar2 ? 'المستحقات المتأخرة' : 'Unpaid dues') + '</b> ' + fmt(dues) + '</li>' +
        '<li><b>' + (ar2 ? 'بدل فترة العلاج' : 'Treatment allowance') + '</b> ' + fmt(treatPay) + '</li>' +
        '<li><b>' + (ar2 ? 'مبلغ مرتبط بنسبة العجز' : 'Amount linked to disability') + '</b> ' + fmt(disAmt) + '</li>' +
        '<li><b>' + (ar2 ? 'بدل خدمة (تقديري)' : 'Service allowance (estimate)') + '</b> ' + fmt(service) + '</li>' +
        '<li><b>' + (ar2 ? 'مصاريف مباشرة' : 'Direct costs') + '</b> ' + fmt(costs) + '</li>' +
        '<li><b>' + (ar2 ? 'الإجمالي التقديري' : 'Estimated total') + '</b> <b style="color:#0A1E33">' + fmt(total) + ' ' + (ar2 ? 'جنيه' : 'EGP') + '</b></li>' +
        '</ul><p class="small" style="margin:10px 0 0">' + (ar2 ? 'ده حساب تقريبي على أرقامك، ومش تقييم قانوني ولا وعد بنتيجة.' : 'This is an arithmetic estimate on your own figures, not a legal assessment and not a promise of any outcome.') + '</p></div>';
    };
  }

  /* ---------- templates ---------- */
  function initTemplates() {
    var btns = document.querySelectorAll('button[data-copy]');
    for (var i = 0; i < btns.length; i++) {
      btns[i].onclick = function () {
        var id = this.getAttribute('data-copy');
        var el = $(id);
        if (!el) return;
        var txt = el.textContent || el.innerText;
        var done = this;
        try {
          var ta = document.createElement('textarea');
          ta.value = txt;
          document.body.appendChild(ta);
          ta.select();
          document.execCommand('copy');
          document.body.removeChild(ta);
          done.innerHTML = state.lang === 'ar' ? 'تم النسخ' : 'Copied';
        } catch (e) {
          done.innerHTML = state.lang === 'ar' ? 'حدد النص وانسخه يدويًا' : 'Select and copy manually';
        }
      };
    }
  }

  /* ---------- news ---------- */
  function initNews() {
    var box = $('newsList');
    if (!box) return;
    if (!configured) { box.innerHTML = '<div class="empty">' + (state.lang === 'ar' ? 'الأخبار مش متوصلة لسه.' : 'News is not connected yet.') + '</div>'; return; }
    api('GET', '/rest/v1/news?select=title,body,created_at&order=created_at.desc&limit=30', null, function (st, d) {
      var ar2 = state.lang === 'ar';
      if (st !== 200 || !d || !d.length) {
        box.innerHTML = '<div class="empty">' + (ar2 ? 'مفيش أخبار منشورة لسه.' : 'No news published yet.') + '</div>';
        return;
      }
      var h = '';
      for (var i = 0; i < d.length; i++) {
        h += '<div class="panel"><h2 style="margin-top:0">' + esc(d[i].title) + '</h2><p class="small">' + esc((d[i].created_at || '').slice(0, 10)) + '</p><p>' + esc(d[i].body || '') + '</p></div>';
      }
      box.innerHTML = h;
    });
  }

  /* ---------- seafarer tools ---------- */
  var EXIT_DOCS = [
    ['جواز السفر وكتاب البحار', 'Passport and seaman\u2019s book'],
    ['عقد العمل وكل الملاحق', 'Employment contract and all annexes'],
    ['شهادة مدة الخدمة موقّعة', 'Signed certificate of service'],
    ['كشف المرتبات أو إيصالات الاستلام', 'Wage slips or receipts'],
    ['تقرير طبي أو تقرير الحادث إن وجد', 'Medical or accident report, if any'],
    ['بيانات السفينة (الاسم، العلم، رقم IMO)', 'Vessel details (name, flag, IMO number)'],
    ['بيانات المالك أو الوكيل وأرقام التواصل', 'Owner or agent details and contacts'],
    ['شهادات الكفاءة والتأهيل', 'Certificates of competency'],
    ['إيصالات المصاريف اللي دفعتها', 'Receipts for costs you paid'],
    ['صور أو تسجيلات للواقعة', 'Photos or recordings of the event']
  ];

  function bagKey(t) { return 'seru_bag_' + t; }
  function exitKey() { return 'seru_exit'; }

  function readChecked(key, len) {
    var out = {};
    try {
      var raw = localStorage.getItem(key);
      if (raw) out = JSON.parse(raw);
    } catch (e) { out = {}; }
    return out;
  }

  function saveChecked(key, obj) {
    try { localStorage.setItem(key, JSON.stringify(obj)); } catch (e) {}
  }

  function renderBag() {
    var sel = $('bagType');
    var list = $('bagList');
    if (!sel || !list) return;
    var type = sel.value;
    var data = ASSESS[type] ? ASSESS[type][state.lang] : null;
    if (!data) return;
    var checked = readChecked(bagKey(type));
    var h = '', done = 0;
    for (var i = 0; i < data.docs.length; i++) {
      var on = checked['d' + i] ? ' checked' : '';
      if (checked['d' + i]) done++;
      h += '<li><label class="chk"><input type="checkbox" data-bag="' + i + '"' + on + '> ' + esc(data.docs[i]) + '</label></li>';
    }
    list.innerHTML = h;
    var pr = $('bagProgress');
    if (pr) pr.innerHTML = (state.lang === 'ar' ? 'خلصت ' : 'Collected ') + done + ' / ' + data.docs.length;
    var boxes = list.querySelectorAll('input[data-bag]');
    for (var j = 0; j < boxes.length; j++) {
      boxes[j].onchange = function () {
        var c = readChecked(bagKey(type));
        c['d' + this.getAttribute('data-bag')] = this.checked;
        saveChecked(bagKey(type), c);
        renderBag();
      };
    }
  }

  function renderExit() {
    var list = $('exitList');
    if (!list) return;
    var checked = readChecked(exitKey());
    var h = '', done = 0;
    for (var i = 0; i < EXIT_DOCS.length; i++) {
      var on = checked['e' + i] ? ' checked' : '';
      if (checked['e' + i]) done++;
      h += '<li><label class="chk"><input type="checkbox" data-exit="' + i + '"' + on + '> ' + esc(state.lang === 'ar' ? EXIT_DOCS[i][0] : EXIT_DOCS[i][1]) + '</label></li>';
    }
    list.innerHTML = h;
    var pr = $('exitProgress');
    if (pr) pr.innerHTML = (state.lang === 'ar' ? 'معاك ' : 'You have ') + done + ' / ' + EXIT_DOCS.length;
    var boxes = list.querySelectorAll('input[data-exit]');
    for (var j = 0; j < boxes.length; j++) {
      boxes[j].onchange = function () {
        var c = readChecked(exitKey());
        c['e' + this.getAttribute('data-exit')] = this.checked;
        saveChecked(exitKey(), c);
        renderExit();
      };
    }
  }

  function initTools() {
    var sel = $('bagType');
    if (!sel) return;
    renderBag();
    renderExit();
    sel.onchange = renderBag;
    var wc = $('wCalc');
    if (wc) wc.onclick = function () {
      var ar2 = state.lang === 'ar';
      var num = function (id) { var e = $(id); return e && e.value ? parseFloat(e.value) : 0; };
      var wage = num('wWage'), months = num('wMonths'), paid = num('wPaid'), extra = num('wExtra');
      var due = wage * months + extra;
      var diff = due - paid;
      var fmt = function (n) { return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
      var h = '<div class="panel" style="margin:0"><ul class="kv">';
      h += '<li><b>' + (ar2 ? 'المستحق' : 'Earned') + '</b> ' + fmt(due) + '</li>';
      h += '<li><b>' + (ar2 ? 'المدفوع' : 'Paid') + '</b> ' + fmt(paid) + '</li>';
      h += '<li><b>' + (ar2 ? 'الفرق' : 'Difference') + '</b> <b style="color:' + (diff > 0 ? '#8C2020' : '#1F5C34') + '">' + fmt(diff) + '</b></li>';
      h += '</ul>';
      h += '<p class="small" style="margin:10px 0 0">' + (diff > 0
        ? (ar2 ? 'قبل ما تنزل من السفينة: اطلب كشف حساب موقّع، وخلّي معاك نسخة من العقد وكشف المرتبات. سجّل الواقعة في أقرب وقت.'
               : 'Before you leave the vessel: ask for a signed statement of account and keep a copy of the contract and wage slips. Record the matter as early as you can.')
        : (ar2 ? 'الفرق مش لصالحك على الأرقام دي — راجع البدلات والساعات الإضافية في العقد.'
               : 'On these figures the difference is not in your favour — check the allowances and overtime in the contract.')) + '</p></div>';
      $('wOut').innerHTML = h;
    };
  }

  /* ---------- evidence box ---------- */
  var evToken = null, evUser = null;

  function evMsg(kind, text) { var b = $('evMsg'); if (b) { b.className = 'form-msg ' + kind; b.innerHTML = text; } }

  function sha256Hex(buf, cb) {
    if (window.crypto && window.crypto.subtle && window.crypto.subtle.digest) {
      window.crypto.subtle.digest('SHA-256', buf).then(function (h) {
        var a = new Uint8Array(h), s = '';
        for (var i = 0; i < a.length; i++) s += ('0' + a[i].toString(16)).slice(-2);
        cb(s);
      })['catch'](function () { cb(''); });
      return;
    }
    cb('');
  }

  function evLogin() {
    var email = $('evEmail').value, pass = $('evPass').value;
    if (!email || !pass) return;
    api('POST', '/auth/v1/token?grant_type=password', { email: email, password: pass }, function (st, d) {
      if (st === 200 && d && d.access_token) { evDone(d); return; }
      api('POST', '/auth/v1/signup', { email: email, password: pass }, function (st2, d2) {
        if (st2 === 200 && d2 && d2.access_token) { evDone(d2); return; }
        evMsg('err', state.lang === 'ar' ? 'البريد أو كلمة السر غير صحيحة.' : 'Wrong email or password.');
      });
    });
  }

  function evDone(d) {
    evToken = d.access_token; evUser = d.user;
    try { localStorage.setItem('seru_seafarer', d.access_token); } catch (e) {}
    $('evAuth').style.display = 'none';
    $('evPanel').style.display = 'block';
    evList();
  }

  function evList() {
    api('GET', '/rest/v1/evidence?select=name,hash,created_at,note&order=created_at.desc&limit=20', null, function (st, d) {
      var box = $('evList');
      var ar2 = state.lang === 'ar';
      if (st !== 200 || !d || !d.length) { box.innerHTML = '<p class="small">' + (ar2 ? 'مفيش أدلة محفوظة لسه.' : 'No evidence saved yet.') + '</p>'; return; }
      var h = '<ul class="kv">';
      for (var i = 0; i < d.length; i++) {
        h += '<li><b>' + esc(d[i].name || '') + '</b><br><span class="small">' + esc((d[i].created_at || '').slice(0, 16).replace('T', ' ')) + ' · ' + (ar2 ? 'بصمة: ' : 'hash: ') + '<code style="font-size:.8em">' + esc((d[i].hash || '').slice(0, 16)) + '…</code></span></li>';
      }
      h += '</ul>';
      box.innerHTML = h;
    }, evToken);
  }

  function evUpload() {
    var f = $('evFile') && $('evFile').files ? $('evFile').files[0] : null;
    var ar2 = state.lang === 'ar';
    if (!f || !evToken) return;
    var reader = new FileReader();
    reader.onload = function (e) {
      sha256Hex(e.target.result, function (hash) {
        var ext = (f.name || 'file').split('.').pop().toLowerCase();
        if (!/^(jpg|jpeg|png|mp4|mov|mp3|m4a|wav|webm|pdf)$/.test(ext)) ext = 'bin';
        var path = evUser.id + '/' + (new Date().getTime()) + '-' + Math.floor(Math.random() * 1e6) + '.' + ext;
        var x = new XMLHttpRequest();
        x.open('POST', SB + '/storage/v1/object/evidence/' + path, true);
        x.setRequestHeader('apikey', KEY);
        x.setRequestHeader('Authorization', 'Bearer ' + evToken);
        x.setRequestHeader('Content-Type', f.type || 'application/octet-stream');
        x.onreadystatechange = function () {
          if (x.readyState !== 4) return;
          if (x.status >= 200 && x.status < 300) {
            api('POST', '/rest/v1/evidence', {
              user_id: evUser.id, name: f.name, path: path, hash: hash || null,
              size_bytes: f.size, note: $('evNote') ? $('evNote').value : null
            }, function (st) {
              if (st === 201 || st === 200) { evMsg('ok', ar2 ? 'اتحفظ الدليل بالبصمة.' : 'Evidence saved with its fingerprint.'); evList(); }
              else evMsg('err', ar2 ? 'اتحفظ الملف بس سجل البصمة فشل.' : 'The file was stored but the fingerprint record failed.');
            }, evToken);
          } else {
            evMsg('err', ar2 ? 'فشل رفع الملف.' : 'The upload failed.');
          }
        };
        x.send(f);
      });
    };
    reader.readAsArrayBuffer(f);
  }

  function initEvidence() {
    if (!$('evLogin')) return;
    var t = null;
    try { t = localStorage.getItem('seru_seafarer'); } catch (e) {}
    if (t) {
      api('GET', '/auth/v1/user', null, function (st, d) {
        if (st === 200 && d && d.id) { evToken = t; evUser = d; $('evAuth').style.display = 'none'; $('evPanel').style.display = 'block'; evList(); }
      }, t);
    }
    $('evLogin').onclick = evLogin;
    $('evUpload').onclick = evUpload;
  }

  /* ---------- boot ---------- */
  function boot() {
    var saved = null;
    try { saved = localStorage.getItem('seru_lang'); } catch (e) {}
    fillSelects();
    initDirectory();
    initProfile();
    initRegister();
    initAdmin();
    initAssess();
    initRoute();
    initRequest();
    initCalculator();
    initTemplates();
    initNews();
    initTools();
    initEvidence();
    var sel = $('langSel');
    if (sel) sel.onchange = function () { applyLang(this.value); };
    var mb = $('menuBtn');
    if (mb) mb.onclick = function () {
      var nav = $('nav');
      if (nav) nav.className = nav.className.indexOf('open') === -1 ? 'main-nav open' : 'main-nav';
    };
    if (saved && saved !== 'ar') applyLang(saved);
  }

  /* shared lists so page scripts (training) use the same vocabulary */
  window.SERU_LISTS = { specs: SPECS, govs: GOVS, specLabel: specLabel, govLabel: govLabel };

  if (document.addEventListener) document.addEventListener('DOMContentLoaded', boot);
  else window.onload = boot;
})();
