/* SERU — appointment request from a public lawyer profile. ES5, no dependencies. */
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
    el.innerHTML =
      '<div class="appt-box">' +
      '<h3>' + esc(t('احجز موعد مع المحامي')) + '</h3>' +
      '<div class="field"><label>' + esc(t('الاسم')) + '</label><input type="text" id="seruApName"></div>' +
      '<div class="field"><label>' + esc(t('رقم الموبايل أو الواتساب')) + '</label><input type="tel" id="seruApPhone"></div>' +
      '<div class="field"><label>' + esc(t('التاريخ والوقت المطلوب')) + '</label><input type="datetime-local" id="seruApWhen"></div>' +
      '<div class="field"><label>' + esc(t('ملاحظة (اختياري)')) + '</label><input type="text" id="seruApNote"></div>' +
      '<button class="btn btn-gold btn-block" type="button" id="seruApSend">' + esc(t('إرسال طلب الموعد')) + '</button>' +
      '<p class="form-msg" id="seruApMsg"></p></div>';

    var msg = el.querySelector('#seruApMsg');
    el.querySelector('#seruApSend').onclick = function () {
      var name = el.querySelector('#seruApName').value;
      var phone = el.querySelector('#seruApPhone').value;
      var when = el.querySelector('#seruApWhen').value;
      if (!name || !phone) { msg.className = 'form-msg err'; msg.innerHTML = esc(t('الاسم والرقم مطلوبين.')); return; }
      var iso = when ? new Date(when).toISOString() : null;
      msg.className = 'form-msg';
      msg.innerHTML = esc(t('بيتم الإرسال...'));
      rpc('book_appointment', {
        p_lawyer: lawyerId, p_name: name, p_phone: phone, p_email: null,
        p_when: iso, p_mode: 'office', p_note: el.querySelector('#seruApNote').value
      }, function (st) {
        if (st === 200) {
          msg.className = 'form-msg ok';
          msg.innerHTML = esc(t('تم إرسال طلب الموعد. المحامي هيراجعه ويأكد الميعاد معاك.'));
          el.querySelector('#seruApName').value = '';
          el.querySelector('#seruApPhone').value = '';
          el.querySelector('#seruApNote').value = '';
        } else {
          msg.className = 'form-msg err';
          msg.innerHTML = esc(t('تعذر إرسال الطلب. جرّب تاني.'));
        }
      });
    };
  }

  window.SERU_APPT = { mount: mount };
  function autoMount() {
    var auto = document.getElementById('seru-appointment');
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
