/* ===========================================================
   SERU — universal search (page 8)
   Searches the library, the templates, the news and the FAQ.
   Works offline from the bundled index; «تحديث الفهرس» rebuilds it.
   =========================================================== */
(function () {
  'use strict';
  var A = window.SERU_ADD;
  var LOCAL_INDEX = 'seru_search_local';
  var LOCAL_NEWS = 'seru_search_news';
  var KIND_LABEL = {
    library: ['المكتبة', 'Library'],
    templates: ['القوالب', 'Templates'],
    news: ['الأخبار', 'News'],
    faq: ['الأسئلة الشائعة', 'FAQ']
  };
  var state = { q: '', kind: 'all' };

  function T(ar, en) {
    return '<span data-ar="' + A.esc(ar) + '" data-en="' + A.esc(en) + '">' + A.esc(ar) + '</span>';
  }

  /* ---------- normalisation (Arabic aware) ---------- */
  function norm(s) {
    s = String(s || '').toLowerCase();
    s = s.replace(/[\u064B-\u0652\u0670\u0640]/g, '');
    s = s.replace(/[\u0623\u0625\u0622\u0671]/g, '\u0627');
    s = s.replace(/\u0649/g, '\u064A');
    s = s.replace(/\u0629/g, '\u0647');
    s = s.replace(/[\u0624]/g, '\u0648');
    s = s.replace(/[\u0626]/g, '\u064A');
    s = s.replace(/[^\w\u0600-\u06FF]+/g, ' ');
    return s.replace(/\s+/g, ' ').replace(/^ | $/g, '');
  }
  function tokensOf(q) {
    var n = norm(q), out = [], p = n.split(' '), i;
    for (i = 0; i < p.length; i++) if (p[i] && p[i].length > 1) out.push(p[i]);
    if (!out.length && n) out.push(n);
    return out;
  }

  /* ---------- highlight ---------- */
  function variant(tok) {
    var s = '', i, c;
    for (i = 0; i < tok.length; i++) {
      c = tok.charAt(i);
      if (c === '\u0627') s += '[\u0627\u0623\u0625\u0622]';
      else if (c === '\u0647') s += '[\u0647\u0629]';
      else if (c === '\u064A') s += '[\u064A\u0649]';
      else if (c === '\u0648') s += '[\u0648\u0624]';
      else if ('\\^$.*+?()[]{}|'.indexOf(c) >= 0) s += '\\' + c;
      else s += c;
    }
    return s;
  }
  function highlighter(q) {
    var toks = tokensOf(q), pats = [], i;
    for (i = 0; i < toks.length; i++) pats.push(variant(toks[i]));
    if (!pats.length) return null;
    try { return new RegExp('(' + pats.join('|') + ')', 'gi'); } catch (e) { return null; }
  }
  function snippet(text, q) {
    var t = String(text || '');
    var re = highlighter(q);
    var cut = 0;
    if (re) {
      var m = re.exec(t);
      if (m) cut = Math.max(0, m.index - 70);
    }
    var s = t.substr(cut, 240);
    if (cut > 0) s = '… ' + s;
    if (cut + 240 < t.length) s += ' …';
    var esc = A.esc(s);
    if (re) {
      try { esc = esc.replace(highlighter(q), '<mark>$1</mark>'); } catch (e) {}
    }
    return esc;
  }

  /* ---------- data ---------- */
  function allItems() {
    var base = window.SERU_SEARCH_INDEX || [];
    var local = A.readJSON(LOCAL_INDEX, null);
    var items = (local && local.length) ? local : base;
    var news = A.readJSON(LOCAL_NEWS, []);
    var out = items.slice(0);
    for (var i = 0; i < news.length; i++) out.push(news[i]);
    return out;
  }

  function score(it, toks, q) {
    var t = norm((it.t_ar || '') + ' ' + (it.t_en || ''));
    var b = norm((it.b_ar || '') + ' ' + (it.b_en || ''));
    var s = 0, i, t0;
    for (i = 0; i < toks.length; i++) {
      t0 = toks[i];
      if (t.indexOf(t0) >= 0) s += 6;
      else if (b.indexOf(t0) >= 0) s += 2;
      else return -1;
    }
    var phrase = norm(q);
    if (phrase && t.indexOf(phrase) >= 0) s += 5;
    else if (phrase && b.indexOf(phrase) >= 0) s += 2;
    return s;
  }

  function run() {
    var box = A.$('sResults'), count = A.$('sCount');
    var q = state.q;
    var items = allItems();
    var toks = tokensOf(q);
    var hits = [], i;
    if (toks.length) {
      for (i = 0; i < items.length; i++) {
        var sc = score(items[i], toks, q);
        if (sc >= 0) { items[i]._s = sc; hits.push(items[i]); }
      }
      hits.sort(function (a, b) { return b._s - a._s; });
    }
    /* counts per kind (before the chip filter) */
    var counts = { all: hits.length, library: 0, templates: 0, news: 0, faq: 0 };
    for (i = 0; i < hits.length; i++) if (counts[hits[i].k] !== undefined) counts[hits[i].k]++;
    drawChips(counts);

    var shown = [];
    for (i = 0; i < hits.length; i++) {
      if (state.kind === 'all' || hits[i].k === state.kind) shown.push(hits[i]);
    }

    if (!q) {
      box.innerHTML = '<div class="add-empty">' + T('اكتب كلمة واحدة على الأقل. البحث بيدور في المكتبة والقوالب والأخبار والأسئلة الشائعة.', 'Type at least one word. The search covers the library, the templates, the news and the FAQ.') + '</div>';
      if (count) count.innerHTML = '';
      A.relang();
      return;
    }
    if (!shown.length) {
      box.innerHTML = '<div class="add-empty">' + T('مفيش نتايج للكلمة دي. جرّب كلمة أعم، أو واحدة من الكلمات اللي تحت.', 'No results for that. Try a broader word, or one of the words below.') + '</div>';
      if (count) count.innerHTML = '';
      A.relang();
      return;
    }
    var h = '<ul class="add-res">';
    for (i = 0; i < shown.length && i < 40; i++) {
      var it = shown[i], lab = KIND_LABEL[it.k] || ['', ''];
      h += '<li>';
      h += '<span class="k" data-ar="' + A.esc(lab[0]) + '" data-en="' + A.esc(lab[1]) + '">' + A.esc(lab[0]) + '</span>';
      h += '<h3><a href="' + A.esc(it.u) + '">' + snippet(it.t_ar || it.t_en || '', q) + '</a></h3>';
      h += '<p>' + snippet(it.b_ar || it.b_en || '', q) + '</p>';
      h += '</li>';
    }
    h += '</ul>';
    box.innerHTML = h;
    if (count) count.innerHTML = A.fmtNum(shown.length) + ' ' + T('نتيجة', 'results');
    A.relang();
  }

  function drawChips(counts) {
    var box = A.$('sChips');
    if (!box) return;
    var order = ['all', 'library', 'templates', 'news', 'faq'], h = '', i, k, lab;
    for (i = 0; i < order.length; i++) {
      k = order[i];
      lab = k === 'all' ? ['الكل', 'All'] : KIND_LABEL[k];
      h += '<button type="button" class="add-chip' + (state.kind === k ? ' on' : '') + '" data-k="' + k + '">' +
        '<span data-ar="' + A.esc(lab[0]) + '" data-en="' + A.esc(lab[1]) + '">' + A.esc(lab[0]) + '</span>' +
        ' <span class="c">' + (counts[k] || 0) + '</span></button>';
    }
    box.innerHTML = h;
    A.relang();
    var btns = box.getElementsByTagName('button');
    for (i = 0; i < btns.length; i++) {
      btns[i].onclick = function () {
        state.kind = this.getAttribute('data-k');
        run();
      };
    }
  }

  /* ---------- crawl (rebuild the index from the live pages) ---------- */
  function textOf(html) {
    return String(html || '')
      .replace(/<br\s*\/?>/gi, ' ')
      .replace(/<[^>]*>/g, ' ')
      .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"')
      .replace(/\s+/g, ' ').replace(/^ | $/g, '');
  }
  function attrOf(tag, name) {
    var m = new RegExp(name + '\\s*=\\s*"([^"]*)"').exec(tag);
    return m ? m[1] : '';
  }
  function grab(main, kind, url) {
    var out = [], i;
    if (kind === 'library' || kind === 'templates') {
      var chunks = main.split('<div class="panel">');
      for (i = 1; i < chunks.length; i++) {
        var ch = chunks[i];
        var hm = /<h2([^>]*)>([\s\S]*?)<\/h2>/.exec(ch);
        var title = hm ? textOf(hm[2]) : '';
        var tAr = hm ? (attrOf(hm[1], 'data-ar') || title) : title;
        var tEn = hm ? (attrOf(hm[1], 'data-en') || title) : title;
        var bAr = '', bEn = '', j;
        if (kind === 'library') {
          var lis = ch.match(/<li[^>]*>[\s\S]*?<\/li>/g) || [];
          for (j = 0; j < lis.length; j++) {
            var tag = /<li([^>]*)>/.exec(lis[j]);
            bAr += ' ' + textOf(lis[j]);
            bEn += ' ' + (tag ? (attrOf(tag[1], 'data-en') || '') : '');
          }
        } else {
          var pre = /<pre[^>]*>([\s\S]*?)<\/pre>/.exec(ch);
          bAr = pre ? textOf(pre[1]).slice(0, 400) : '';
          bEn = '';
        }
        if (title || bAr) out.push({ k: kind, t_ar: tAr, t_en: tEn, b_ar: textOf(bAr).slice(0, 900), b_en: textOf(bEn).slice(0, 900), u: url });
      }
      return out;
    }
    /* faq: h2 then p */
    var parts = main.split(/<h2/i);
    for (i = 1; i < parts.length; i++) {
      var seg = parts[i];
      var hm2 = /^([^>]*)>([\s\S]*?)<\/h2>/.exec(seg);
      if (!hm2) continue;
      var pm = /<p([^>]*)>([\s\S]*?)<\/p>/.exec(seg);
      var t2 = textOf(hm2[2]);
      out.push({
        k: 'faq',
        t_ar: attrOf(hm2[1], 'data-ar') || t2,
        t_en: attrOf(hm2[1], 'data-en') || t2,
        b_ar: pm ? textOf(pm[2]) : '',
        b_en: pm ? (attrOf(pm[1], 'data-en') || '') : '',
        u: url
      });
    }
    return out;
  }

  function crawl() {
    var m = A.$('sMsg');
    var files = [['library.html', 'library'], ['templates.html', 'templates'], ['faq.html', 'faq']];
    var items = [], done = 0;
    if (m) { m.className = 'add-msg on info'; m.innerHTML = T('بيتم تحديث الفهرس...', 'Rebuilding the index...'); A.relang(); }
    var finish = function () {
      if (items.length) A.writeJSON(LOCAL_INDEX, items);
      /* news */
      if (A.configured) {
        A.api('GET', '/rest/v1/news?select=title,body,created_at&order=created_at.desc&limit=30', null, function (st, d) {
          var news = [];
          if (st === 200 && d && d.length) {
            for (var i = 0; i < d.length; i++) {
              news.push({ k: 'news', t_ar: d[i].title || '', t_en: d[i].title || '', b_ar: d[i].body || '', b_en: '', u: 'news.html' });
            }
          }
          A.writeJSON(LOCAL_NEWS, news);
          after(news.length);
        });
      } else after(0);
    };
    var after = function (nNews) {
      if (m) {
        m.className = 'add-msg on ok';
        m.innerHTML = T('اتحدث الفهرس: ' + items.length + ' عنصر من الصفحات و' + nNews + ' خبر.',
          'Index rebuilt: ' + items.length + ' items from the pages and ' + nNews + ' news items.');
        A.relang();
      }
      run();
    };
    for (var i = 0; i < files.length; i++) {
      (function (file, kind) {
        var x = new XMLHttpRequest();
        x.open('GET', file, true);
        x.onreadystatechange = function () {
          if (x.readyState !== 4) return;
          if (x.status === 200 && x.responseText) {
            var html = x.responseText;
            var s = html.indexOf('<main');
            var e = html.indexOf('</main>');
            var main = s >= 0 && e > s ? html.slice(s, e) : html;
            var got = grab(main, kind, file);
            for (var j = 0; j < got.length; j++) items.push(got[j]);
          }
          done++;
          if (done === files.length) finish();
        };
        x.send(null);
      })(files[i][0], files[i][1]);
    }
  }

  function setQuery(q, push) {
    state.q = q;
    if (A.$('sInput')) A.$('sInput').value = q;
    if (push && window.history && history.replaceState) {
      try { history.replaceState(null, '', 'search.html' + (q ? '?q=' + encodeURIComponent(q) : '')); } catch (e) {}
    }
    run();
  }

  function boot() {
    if (!A.$('sInput')) return;
    A.track('/search.html');
    var t = null, inp = A.$('sInput');
    inp.onkeyup = function () {
      clearTimeout(t);
      t = setTimeout(function () { setQuery(inp.value, true); }, 220);
    };
    inp.onkeydown = function (e) { if ((e.keyCode || 0) === 13) setQuery(inp.value, true); };
    A.$('sGo').onclick = function () { setQuery(inp.value, true); };
    A.$('sRefresh').onclick = crawl;
    var words = A.$('sWords');
    if (words) {
      var btns = words.getElementsByTagName('button'), i;
      for (i = 0; i < btns.length; i++) {
        btns[i].onclick = function () { setQuery(this.getAttribute('data-q'), true); };
      }
    }
    var q0 = A.qs('q');
    if (q0) setQuery(q0, false); else run();
    if (A.qs('refresh') === '1') crawl();
    var sel = A.$('langSel');
    if (sel && sel.addEventListener) sel.addEventListener('change', function () { setTimeout(run, 60); });
  }

  A.onReady(boot);
})();
