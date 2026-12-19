/* SERU — private feedback after a case (stored for admin + lawyer only, never published).
   ES5, no dependencies. */
(function () {
  'use strict';
  var CFG = window.SERU_CONFIG || window.FANAR_CONFIG || {};
  var SB = CFG.supabaseUrl || CFG.supabase_url || '';
  var KEY = CFG.supabaseAnonKey || CFG.supabase_key || '';

  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function rpc(fn, body, cb) {
    var x = new XMLHttpRequest();
    x.open('POST', SB + '/rest/v1/rpc/' + fn, true);
    x.setRequestHeader('apikey', KEY);
    x.setRequestHeader('Authorization', 'Bearer ' + KEY);
    x.setRequestHeader('Content-Type', 'application/json');
    x.onreadystatechange = function () {
      if (x.readyState !== 4) return;
      var d = null; try { d = JSON.parse(x.responseText); } catch (e) {}
      cb(x.status, d);
    };
    x.send(JSON.stringify(body || {}));
  }

  function mount(el, opts) {
    if (!el) return;
    var lawyerId = (opts && opts.lawyerId) || el.getAttribute('data-lawyer') || '';
    var t = (opts && opts.t) || function (ar) { return ar; };
    var stars = 0;

    el.innerHTML =
      '<div class="rate-box">' +
      '<h3>' + esc(t('قيّم تجربتك مع المحامي')) + '</h3>' +
      '<p class="small">' + esc(t('التقييم ده بيروح للإدارة والمحامي بس، ومش بيتنشر على الموقع.')) + '</p>' +
      '<div class="stars" id="seruStars">' +
      '<button type="button" data-v="1">★</button><button type="button" data-v="2">★</button>' +
      '<button type="button" data-v="3">★</button><button type="button" data-v="4">★</button>' +
      '<button type="button" data-v="5">★</button></div>' +
      '<div class="field"><label>' + esc(t('كود القضية')) + '</label><input type="text" id="seruRateCode" placeholder="FN123456"></div>' +
      '<div class="field"><label>' + esc(t('تعليق (اختياري)')) + '</label><textarea id="seruRateText" rows="3"></textarea></div>' +
      '<button class="btn btn-ghost btn-block" type="button" id="seruRateSend">' + esc(t('إرسال التقييم')) + '</button>' +
      '<p class="form-msg" id="seruRateMsg"></p></div>';

    var wrap = el.querySelector('#seruStars');
    var btns = wrap.getElementsByTagName('button');
    for (var i = 0; i < btns.length; i++) {
      btns[i].onclick = function () {
        stars = parseInt(this.getAttribute('data-v'), 10);
        for (var j = 0; j < btns.length; j++) {
          btns[j].className = (parseInt(btns[j].getAttribute('data-v'), 10) <= stars) ? 'on' : '';
        }
      };
    }

    var msg = el.querySelector('#seruRateMsg');
    el.querySelector('#seruRateSend').onclick = function () {
      if (!stars) { msg.className = 'form-msg err'; msg.innerHTML = esc(t('اختار عدد النجوم الأول.')); return; }
      msg.className = 'form-msg'; msg.innerHTML = esc(t('بيتم الإرسال...'));
      rpc('submit_review', {
        p_lawyer: lawyerId, p_code: el.querySelector('#seruRateCode').value,
        p_stars: stars, p_comment: el.querySelector('#seruRateText').value
      }, function (st) {
        if (st === 200) {
          msg.className = 'form-msg ok';
          msg.innerHTML = esc(t('شكرًا، التقييم وصل للإدارة.'));
          el.querySelector('#seruRateText').value = '';
        } else {
          msg.className = 'form-msg err';
          msg.innerHTML = esc(t('تعذر إرسال التقييم.'));
        }
      });
    };
  }

  window.SERU_RATE = { mount: mount };
  function autoMount() {
    var auto = document.getElementById('seru-rating');
    if (auto) {
      mount(auto, {
        lawyerId: auto.getAttribute('data-lawyer') || '',
        t: function (ar) {
          var d = window.SERU_I18N && window.SERU_I18N.dict;
          return (d && d[ar]) || ar;
        }
      });
    }
  }

  function afterDict(fn) {
    var n = 0;
    (function chk() {
      if ((window.SERU_I18N && window.SERU_I18N.dict) || n > 30) { fn(); return; }
      n++; setTimeout(chk, 120);
    })();
  }
  autoMount();
  afterDict(autoMount);
  document.addEventListener('seru:dict', function () { autoMount(); });
})();
