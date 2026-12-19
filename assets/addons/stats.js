/* ===========================================================
   SERU — admin statistics (page 9)
   Visitors, requests, top specialisation, registered lawyers,
   plus news / tips / shared documents counts. One page.
   =========================================================== */
(function () {
  'use strict';
  var A = window.SERU_ADD;
  var token = null, email = '';
  var demo = false;

  function T(ar, en) {
    return '<span data-ar="' + A.esc(ar) + '" data-en="' + A.esc(en) + '">' + A.esc(ar) + '</span>';
  }
  function msg(el, kind, html) {
    if (!el) return;
    el.className = 'add-msg on ' + kind;
    el.innerHTML = html;
    A.relang();
  }

  function daysAgo(n) {
    var d = new Date();
    d.setDate(d.getDate() - n);
    return A.todayISO(d);
  }

  function card(lblAr, lblEn, num, subAr, subEn, navy) {
    var shown;
    if (num === null || num === undefined) shown = '—';
    else if (typeof num === 'string') shown = A.esc(num);
    else shown = A.fmtNum(num);
    return '<div class="add-stat' + (navy ? ' navy' : '') + '">' +
      '<p class="lbl">' + T(lblAr, lblEn) + '</p>' +
      '<p class="num">' + shown + '</p>' +
      (subAr ? '<p class="sub">' + T(subAr, subEn || subAr) + '</p>' : '') +
      '</div>';
  }

  function bars(rows, total, navy) {
    var h = '<div class="add-bars">', i, pct;
    for (i = 0; i < rows.length; i++) {
      pct = total ? Math.round(rows[i][1] * 100 / total) : 0;
      if (pct < 2) pct = 2;
      h += '<div class="add-bar-row">';
      h += '<span class="nm">' + A.esc(rows[i][0]) + ' <span>' + A.fmtNum(rows[i][1]) + '</span></span>';
      h += '<div class="add-bar' + (navy ? ' navy' : '') + '"><i style="width:' + pct + '%"></i></div>';
      h += '</div>';
    }
    h += '</div>';
    return h;
  }

  function spark(series) {
    var max = 1, i;
    for (i = 0; i < series.length; i++) if (series[i][1] > max) max = series[i][1];
    var h = '<div class="add-spark">';
    for (i = 0; i < series.length; i++) {
      var hgt = Math.round(series[i][1] * 46 / max);
      if (hgt < 2) hgt = 2;
      h += '<span title="' + A.esc(series[i][0] + ': ' + series[i][1]) + '" style="height:' + hgt + 'px"></span>';
    }
    h += '</div>';
    return h;
  }

  function specName(k) {
    var s = A.specLabel(k);
    return s ? (A.isAr() ? s[1] : s[2]) : (k || '—');
  }

  function topBy(list, key) {
    var map = {}, i, k;
    for (i = 0; i < list.length; i++) {
      k = list[i][key];
      if (!k) continue;
      if (k instanceof Array) {
        for (var j = 0; j < k.length; j++) map[k[j]] = (map[k[j]] || 0) + 1;
      } else {
        map[k] = (map[k] || 0) + 1;
      }
    }
    var rows = [];
    for (k in map) if (map.hasOwnProperty(k)) rows.push([k, map[k]]);
    rows.sort(function (a, b) { return b[1] - a[1]; });
    return rows;
  }

  function render(d) {
    var h = '';
    var specRows = [], lawRows = [], i2;
    for (i2 = 0; i2 < d.specRows.length; i2++) specRows.push([specName(d.specRows[i2][0]), d.specRows[i2][1]]);
    for (i2 = 0; i2 < d.lawSpecRows.length; i2++) lawRows.push([specName(d.lawSpecRows[i2][0]), d.lawSpecRows[i2][1]]);

    h += '<div class="add-stats">';
    h += card('زوار آخر ٣٠ يوم', 'Visitors, last 30 days', d.visitors, 'التوزيع اليومي تحت', 'Daily chart below', true);
    h += card('طلبات الجمهور', 'Public requests', d.requests, 'آخر ٧ أيام: ' + d.requests7, 'Last 7 days: ' + d.requests7);
    h += card('محامين مسجلين', 'Registered lawyers', d.lawyers, 'منشور: ' + d.lawyersOk + ' · بانتظار: ' + d.lawyersPending, 'Published: ' + d.lawyersOk + ' · Pending: ' + d.lawyersPending);
    h += card('أكتر تخصص مطلوب', 'Top specialisation', d.topSpec || null, d.topSpec ? 'من الطلبات المسجلة' : 'مفيش طلبات لسه', d.topSpec ? 'From recorded requests' : 'No requests yet');
    h += card('أخبار منشورة', 'News items', d.news);
    h += card('نصائح محفوظة', 'Saved tips', d.tips);
    h += '</div>';

    h += '<div class="add-grid">';
    h += '<div class="add-col"><div class="add-panel"><h2>' + T('أكتر تخصص مطلوب', 'Most requested specialisation') + '</h2>';
    h += specRows.length ? bars(specRows, d.requests) : '<div class="add-empty">' + T('مفيش طلبات لسه.', 'No requests yet.') + '</div>';
    h += '</div></div>';

    h += '<div class="add-col"><div class="add-panel"><h2>' + T('الزوار آخر ١٤ يوم', 'Visitors, last 14 days') + '</h2>';
    h += d.visitors ? spark(d.series) : '<div class="add-empty">' + T('عدّاد الزوار مش مفعّل لسه.', 'The visitor counter is not enabled yet.') + '</div>';
    h += '<p class="small">' + T('كل زائر بيتحسب مرة واحدة في اليوم، من غير أي بيانات شخصية.', 'Each visitor is counted once a day, with no personal data.') + '</p>';
    h += '</div></div>';
    h += '</div>';

    h += '<div class="add-panel"><h2>' + T('توزيع المحامين على التخصصات', 'Lawyers by specialisation') + '</h2>';
    h += lawRows.length ? bars(lawRows.slice(0, 8), d.lawyers, true) : '<div class="add-empty">' + T('مفيش محامين مسجلين لسه.', 'No registered lawyers yet.') + '</div>';
    h += '</div>';

    if (d.recent && d.recent.length) {
      h += '<div class="add-panel"><h2>' + T('آخر الطلبات', 'Latest requests') + '</h2><div class="add-tbl-wrap"><table class="add-tbl"><thead><tr>';
      h += '<th>' + T('التاريخ', 'Date') + '</th><th>' + T('النوع', 'Kind') + '</th><th>' + T('التخصص', 'Specialisation') + '</th><th>' + T('المحافظة', 'Governorate') + '</th>';
      h += '</tr></thead><tbody>';
      for (var i = 0; i < d.recent.length; i++) {
        var r = d.recent[i];
        h += '<tr><td class="add-mono">' + A.esc(A.fmtDate(r.created_at)) + '</td>' +
          '<td>' + A.esc(r.kind || '—') + '</td>' +
          '<td>' + A.esc(specName(r.specialty)) + '</td>' +
          '<td>' + A.esc(r.governorate || '—') + '</td></tr>';
      }
      h += '</tbody></table></div><p class="small">' + T('الأسماء والأرقام مش بتظهر هنا — الصفحة دي للأرقام بس.', 'Names and numbers are not shown here; this page is numbers only.') + '</p></div>';
    }

    if (demo) {
      h = '<div class="add-msg on info" style="display:block"><b>' + T('عرض تجريبي', 'Demo view') + ':</b> ' +
        T('الأرقام اللي تحت تجريبية ومش من قاعدة البيانات، عشان تشوف الشكل قبل الدخول.', 'The numbers below are sample data, not from the database, so you can see the layout before signing in.') + '</div>' + h;
    }
    A.$('stPanel').innerHTML = h;
    A.relang();
  }

  function demoData() {
    return {
      visitors: 412, series: [[daysAgo(13), 18], [daysAgo(12), 24], [daysAgo(11), 21], [daysAgo(10), 33], [daysAgo(9), 29], [daysAgo(8), 41], [daysAgo(7), 36], [daysAgo(6), 22], [daysAgo(5), 27], [daysAgo(4), 31], [daysAgo(3), 38], [daysAgo(2), 34], [daysAgo(1), 29], [daysAgo(0), 29]],
      requests: 37, requests7: 9, lawyers: 12, lawyersOk: 9, lawyersPending: 3,
      news: 4, tips: 30, topSpec: specName('labor'),
      specRows: [['labor', 11], ['property', 8], ['family', 6], ['compensation', 5], ['maritime', 4], ['corporate', 3]],
      lawSpecRows: [['maritime', 5], ['labor', 4], ['family', 3], ['property', 2], ['criminal', 1]],
      recent: [
        { created_at: daysAgo(0), kind: 'lawyer', specialty: 'labor', governorate: 'cairo' },
        { created_at: daysAgo(1), kind: 'seafarer', specialty: 'maritime', governorate: 'alexandria' },
        { created_at: daysAgo(1), kind: 'lawyer', specialty: 'property', governorate: 'giza' },
        { created_at: daysAgo(2), kind: 'lawyer', specialty: 'family', governorate: 'cairo' }
      ]
    };
  }

  function load() {
    A.$('stLoginBox').style.display = 'none';
    A.$('stPanel').style.display = 'block';
    if (demo) { render(demoData()); return; }
    var m = A.$('stMsg');
    A.$('stPanel').innerHTML = '<p class="loading">' + T('بيتم التحميل...', 'Loading...') + '</p>';
    A.relang();

    var out = { visitors: 0, series: [], requests: 0, requests7: 0, lawyers: 0, lawyersOk: 0, lawyersPending: 0, news: 0, tips: 0, topSpec: '', specRows: [], lawSpecRows: [], recent: [] };
    var pending = 4;

    function tick() { if (--pending <= 0) finish(); }
    function finish() {
      render(out);
      if (m) m.className = 'add-msg';
    }

    /* visitors */
    A.api('GET', '/rest/v1/page_views?select=day,hits&day=gte.' + daysAgo(29) + '&order=day.asc', null, function (st, d) {
      if (st === 200 && d) {
        var map = {}, i;
        for (i = 0; i < d.length; i++) {
          out.visitors += Number(d[i].hits) || 0;
          map[d[i].day] = Number(d[i].hits) || 0;
        }
        for (i = 13; i >= 0; i--) {
          var day = daysAgo(i);
          out.series.push([day, map[day] || 0]);
        }
      }
      tick();
    }, token);

    /* requests */
    A.api('GET', '/rest/v1/requests?select=kind,specialty,governorate,created_at&order=created_at.desc&limit=1000', null, function (st, d) {
      if (st === 200 && d) {
        out.requests = d.length;
        out.specRows = topBy(d, 'specialty');
        out.topSpec = out.specRows.length ? specName(out.specRows[0][0]) : '';
        out.recent = d.slice(0, 8);
        var since = daysAgo(7), i;
        for (i = 0; i < d.length; i++) {
          if (String(d[i].created_at || '').slice(0, 10) >= since) out.requests7++;
        }
      }
      tick();
    }, token);

    /* lawyers */
    A.api('GET', '/rest/v1/lawyers?select=id,status,specialties&limit=1000', null, function (st, d) {
      if (st === 200 && d) {
        out.lawyers = d.length;
        var i;
        for (i = 0; i < d.length; i++) {
          if (d[i].status === 'approved') out.lawyersOk++;
          else if (d[i].status === 'pending') out.lawyersPending++;
        }
        out.lawSpecRows = topBy(d, 'specialties');
      }
      tick();
    }, token);

    /* news + tips */
    A.api('GET', '/rest/v1/news?select=id&limit=1000', null, function (st, d) {
      if (st === 200 && d) out.news = d.length;
      A.api('GET', '/rest/v1/daily_tips?select=id&limit=1000', null, function (st2, d2) {
        if (st2 === 200 && d2) out.tips = d2.length;
        tick();
      }, token);
    }, token);
  }

  function login() {
    var e = A.$('stEmail').value, p = A.$('stPass').value;
    if (!e || !p) return;
    A.$('stLogin').disabled = true;
    A.api('POST', '/auth/v1/token?grant_type=password', { email: e, password: p }, function (st, d) {
      A.$('stLogin').disabled = false;
      if (st === 200 && d && d.access_token) {
        token = d.access_token;
        email = e;
        A.writeRaw('fanar_admin', d.access_token);
        A.$('stWho').innerHTML = A.esc(email);
        load();
      } else {
        msg(A.$('stLoginMsg'), 'err', T('البريد أو كلمة السر غير صحيحة.', 'Wrong email or password.'));
      }
    });
  }

  function boot() {
    if (!A.$('stPanel')) return;
    A.track('/stats.html');
    demo = A.qs('demo') === '1';
    A.$('stLogin').onclick = login;
    var t = A.adminToken();
    if (demo) {
      A.$('stLoginBox').style.display = 'none';
      load();
      return;
    }
    if (!t) {
      A.$('stLoginBox').style.display = 'block';
      A.$('stPanel').style.display = 'none';
      return;
    }
    A.api('GET', '/auth/v1/user', null, function (st, d) {
      if (st === 200 && d && d.id) {
        token = t;
        email = d.email || '';
        A.$('stWho').innerHTML = A.esc(email);
        load();
      } else {
        A.$('stLoginBox').style.display = 'block';
        A.$('stPanel').style.display = 'none';
      }
    }, t);
  }

  A.onReady(boot);
})();
