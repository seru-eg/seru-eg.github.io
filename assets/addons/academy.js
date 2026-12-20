/* ===========================================================
   SERU — أكاديمية سرو (page 11)
   Tracks, lessons, an exam after each lesson, progress and a
   printable progress record. Data lives in academy-data.js.
   =========================================================== */
(function () {
  'use strict';
  var A = window.SERU_ADD;
  var KEY = 'seru_academy';
  var PASS = 3;              /* من 5 — 60% */
  var cur = { track: null, lesson: null };

  function T(ar, en) {
    return '<span data-ar="' + A.esc(ar) + '" data-en="' + A.esc(en) + '">' + A.esc(ar) + '</span>';
  }
  function data() { return window.SERU_ACADEMY || { tracks: [] }; }
  function trackById(id) {
    var t = data().tracks, i;
    for (i = 0; i < t.length; i++) if (t[i].id === id) return t[i];
    return null;
  }
  function lessonById(tr, id) {
    if (!tr || !tr.lessons) return null;
    for (var i = 0; i < tr.lessons.length; i++) if (tr.lessons[i].id === id) return tr.lessons[i];
    return null;
  }
  function state() {
    var s = A.readJSON(KEY, null);
    if (!s || typeof s !== 'object') s = {};
    if (!s.tracks) s.tracks = {};
    if (!s.name) s.name = '';
    return s;
  }
  function saveState(s) { A.writeJSON(KEY, s); }
  function tstate(tid) {
    var s = state();
    if (!s.tracks[tid]) s.tracks[tid] = { done: {} };
    if (!s.tracks[tid].done) s.tracks[tid].done = {};
    return s.tracks[tid];
  }
  function doneCount(tr) {
    var ts = tstate(tr.id), n = 0, i;
    for (i = 0; i < tr.lessons.length; i++) if (ts.done[tr.lessons[i].id]) n++;
    return n;
  }
  function pct(done, total) { return total ? Math.round(done * 100 / total) : 0; }

  function show(view) {
    var ids = ['acHome', 'acTrack', 'acLesson', 'acExam', 'acCert', 'acTrial'], i;
    for (i = 0; i < ids.length; i++) {
      var el = A.$(ids[i]);
      if (el) el.style.display = ids[i] === view ? 'block' : 'none';
    }
    window.scrollTo(0, 0);
  }

  /* ---------- home ---------- */
  function viewHome() {
    var box = A.$('acHome');
    var tracks = data().tracks, h = '', i;
    var totalLessons = 0, totalDone = 0;
    for (i = 0; i < tracks.length; i++) {
      if (!tracks[i].soon) { totalLessons += tracks[i].lessons.length; totalDone += doneCount(tracks[i]); }
    }
    h += '<div class="add-panel">';
    h += '<h2 style="margin-top:0">' + T('تقدمك', 'Your progress') + '</h2>';
    h += '<p class="small">' + T('الدروس اللي عدّيتها: ' + totalDone + ' من ' + totalLessons, 'Lessons passed: ' + totalDone + ' of ' + totalLessons) + '</p>';
    h += '<div class="add-bar"><i style="width:' + pct(totalDone, totalLessons) + '%"></i></div>';
    h += '</div>';

    h += '<div class="add-grid">';
    for (i = 0; i < tracks.length; i++) {
      var tr = tracks[i];
      var dn = tr.soon ? 0 : doneCount(tr);
      var tot = tr.lessons.length;
      h += '<div class="add-col">';
      h += '<div class="add-panel">';
      h += '<h3 style="margin-top:0" data-ar="' + A.esc(tr.title_ar) + '" data-en="' + A.esc(tr.title_en) + '">' + A.esc(tr.title_ar) + '</h3>';
      h += '<p class="small">' + (tr.soon ? '<span class="add-badge">' + T('قريبًا', 'Coming soon') + '</span>' : '<span class="add-badge">' + A.esc(T(tr.level_ar, tr.level_en || tr.level_ar)) + '</span> <span class="add-badge add-badge-navy">' + A.esc(tr.hours + ' ' + T('ساعات', 'hours')) + '</span>') + '</p>';
      h += '<p data-ar="' + A.esc(tr.desc_ar) + '" data-en="' + A.esc(tr.desc_en) + '">' + A.esc(tr.desc_ar) + '</p>';
      if (!tr.soon) {
        h += '<div class="add-bar" style="margin:10px 0"><i style="width:' + pct(dn, tot) + '%"></i></div>';
        h += '<p class="small">' + T('خلصت ' + dn + ' من ' + tot + ' دروس', 'Passed ' + dn + ' of ' + tot + ' lessons') + '</p>';
        h += '<a class="btn ' + (dn ? 'btn-gold' : 'btn-gold') + '" href="#/' + A.esc(tr.id) + '">' + (dn ? T('كمّل', 'Continue') : T('ابدأ المسار', 'Start the track')) + '</a>';
      } else {
        h += '<p class="small">' + T('المسار ده بيتضاف من ملف البيانات من غير إعادة بناء.', 'This track is added from the data file, with no rebuilding.') + '</p>';
      }
      h += '</div></div>';
    }
    h += '</div>';
    var trials = data().mockTrials || [];
    if (trials.length) {
      h += '<div class="add-panel" style="border-top-color:#0A1E33">';
      h += '<h2 style="margin-top:0">' + T('محاكمة تجريبية', 'Mock trial') + '</h2>';
      h += '<p class="small">' + T('قاعة محكمة نصية: تختار دورك، تترافع مرحلة مرحلة، وفي الآخر تقييم بنقط وملاحظات. شغالة على أي موبايل، من غير فيديو.', 'A text courtroom: pick your role, argue stage by stage, and get a scored assessment with notes. It runs on any phone, with no video.') + '</p>';
      for (i = 0; i < trials.length; i++) {
        h += '<h3 data-ar="' + A.esc(trials[i].title_ar) + '" data-en="' + A.esc(trials[i].title_en) + '">' + A.esc(trials[i].title_ar) + '</h3>';
        h += '<p data-ar="' + A.esc(trials[i].intro_ar) + '" data-en="' + A.esc(trials[i].intro_en) + '">' + A.esc(trials[i].intro_ar) + '</p>';
        h += '<a class="btn btn-dark" href="#/trial/' + A.esc(trials[i].id) + '">' + T('ادخل القاعة', 'Enter the courtroom') + '</a>';
      }
      h += '</div>';
    }
    box.innerHTML = h;
    A.relang();
  }

  /* ---------- track ---------- */
  function viewTrack(id) {
    var tr = trackById(id);
    if (!tr) { location.hash = '#/'; return; }
    cur.track = tr;
    var ts = tstate(tr.id);
    var dn = doneCount(tr);
    var h = '<p><a href="#/" data-ar="كل المسارات" data-en="All tracks">&larr; كل المسارات</a></p>';
    h += '<div class="add-panel">';
    h += '<h2 style="margin-top:0" data-ar="' + A.esc(tr.title_ar) + '" data-en="' + A.esc(tr.title_en) + '">' + A.esc(tr.title_ar) + '</h2>';
    h += '<p data-ar="' + A.esc(tr.desc_ar) + '" data-en="' + A.esc(tr.desc_en) + '">' + A.esc(tr.desc_ar) + '</p>';
    h += '<div class="add-bar"><i style="width:' + pct(dn, tr.lessons.length) + '%"></i></div>';
    h += '<p class="small">' + T('خلصت ' + dn + ' من ' + tr.lessons.length + ' دروس — النجاح في الامتحان بيسجل الدرس.', 'Passed ' + dn + ' of ' + tr.lessons.length + ' lessons — passing the exam records the lesson.') + '</p>';
    h += '</div>';

    h += '<ul class="add-lod-list">';
    for (var i = 0; i < tr.lessons.length; i++) {
      var l = tr.lessons[i];
      var rec = ts.done[l.id];
      h += '<li>';
      h += '<span class="d">' + T('الدرس ' + (i + 1) + ' · ' + l.minutes + ' دقيقة', 'Lesson ' + (i + 1) + ' · ' + l.minutes + ' min') + '</span>';
      h += '<a class="t" style="text-decoration:none" href="#/' + A.esc(tr.id) + '/' + A.esc(l.id) + '" data-ar="' + A.esc(l.title_ar) + '" data-en="' + A.esc(l.title_en) + '">' + A.esc(l.title_ar) + '</a>';
      if (rec) h += ' <span class="add-badge add-badge-ok">' + T('تم · ' + rec.score + '/5', 'Done · ' + rec.score + '/5') + '</span>';
      h += '<p style="margin:4px 0 0" data-ar="' + A.esc(l.summary_ar) + '" data-en="' + A.esc(l.summary_en) + '">' + A.esc(l.summary_ar) + '</p>';
      h += '</li>';
    }
    h += '</ul>';

    var all = dn === tr.lessons.length && tr.lessons.length > 0;
    h += '<div class="add-panel">';
    h += '<h3 style="margin-top:0">' + T('سجل التقدّم', 'Progress record') + '</h3>';
    if (all) {
      h += '<p>' + T('خلصت كل دروس المسار. تقدر تعرض سجل تقدّم باسمك.', 'You passed every lesson in this track. You can show a progress record in your name.') + '</p>';
      h += '<a class="btn btn-gold" href="#/certificate/' + A.esc(tr.id) + '">' + T('افتح سجل التقدّم', 'Open the progress record') + '</a>';
    } else {
      h += '<p class="small">' + T('سجل التقدّم بيفتح بعد النجاح في كل الدروس.', 'The progress record opens after passing every lesson.') + '</p>';
    }
    h += '</div>';
    A.$('acTrack').innerHTML = h;
    A.relang();
    show('acTrack');
  }

  /* ---------- lesson ---------- */
  function viewLesson(tid, lid) {
    var tr = trackById(tid), l = lessonById(tr, lid);
    if (!tr || !l) { location.hash = '#/'; return; }
    cur.track = tr; cur.lesson = l;
    var idx = 0, i;
    for (i = 0; i < tr.lessons.length; i++) if (tr.lessons[i].id === l.id) idx = i;
    var h = '<p><a href="#/' + A.esc(tr.id) + '" data-ar="رجوع للمسار" data-en="Back to the track">&larr; رجوع للمسار</a></p>';
    h += '<div class="add-panel">';
    h += '<p class="small">' + T('الدرس ' + (idx + 1) + ' من ' + tr.lessons.length + ' · ' + l.minutes + ' دقيقة', 'Lesson ' + (idx + 1) + ' of ' + tr.lessons.length + ' · ' + l.minutes + ' min') + '</p>';
    h += '<h2 style="margin-top:0" data-ar="' + A.esc(l.title_ar) + '" data-en="' + A.esc(l.title_en) + '">' + A.esc(l.title_ar) + '</h2>';
    for (i = 0; i < l.body_ar.length; i++) {
      h += '<p data-ar="' + A.esc(l.body_ar[i]) + '" data-en="' + A.esc((l.body_en && l.body_en[i]) || l.body_ar[i]) + '">' + A.esc(l.body_ar[i]) + '</p>';
    }
    h += '<h3>' + T('خطوات عملية', 'Practical steps') + '</h3><ol>';
    for (i = 0; i < l.steps_ar.length; i++) {
      h += '<li data-ar="' + A.esc(l.steps_ar[i]) + '" data-en="' + A.esc((l.steps_en && l.steps_en[i]) || l.steps_ar[i]) + '">' + A.esc(l.steps_ar[i]) + '</li>';
    }
    h += '</ol>';
    h += '<div class="add-note"><b>' + T('ملاحظة عملية:', 'Practical note:') + '</b> <span data-ar="' + A.esc(l.tip_ar) + '" data-en="' + A.esc(l.tip_en || l.tip_ar) + '">' + A.esc(l.tip_ar) + '</span></div>';
    h += '<p class="small">' + T('المحتوى ده تعليمي عام، مش استشارة قانونية لحالة معينة، والنص الرسمي للقانون هو المرجع.', 'This content is general education, not legal advice on a particular case; the official text of the law is the reference.') + '</p>';
    h += '<a class="btn btn-gold" href="#/' + A.esc(tr.id) + '/' + A.esc(l.id) + '/exam">' + T('امتحان الدرس (٥ أسئلة)', 'Lesson exam (5 questions)') + '</a>';
    h += '</div>';
    A.$('acLesson').innerHTML = h;
    A.relang();
    show('acLesson');
  }

  /* ---------- exam ---------- */
  function viewExam(tid, lid) {
    var tr = trackById(tid), l = lessonById(tr, lid);
    if (!tr || !l) { location.hash = '#/'; return; }
    cur.track = tr; cur.lesson = l;
    var h = '<p><a href="#/' + A.esc(tr.id) + '/' + A.esc(l.id) + '" data-ar="رجوع للدرس" data-en="Back to the lesson">&larr; رجوع للدرس</a></p>';
    h += '<div class="add-panel">';
    h += '<h2 style="margin-top:0">' + T('امتحان: ', 'Exam: ') + '<span data-ar="' + A.esc(l.title_ar) + '" data-en="' + A.esc(l.title_en) + '">' + A.esc(l.title_ar) + '</span></h2>';
    h += '<p class="small">' + T('٥ أسئلة، والنجاح من ' + PASS + ' صح. تقدر تعيد المحاولة زي ما تحب.', '5 questions; pass with ' + PASS + ' correct. You can retry as often as you like.') + '</p>';
    h += '<form id="acForm" onsubmit="return false">';
    for (var i = 0; i < l.quiz.length; i++) {
      var q = l.quiz[i];
      h += '<div class="add-field" style="border-top:1px solid #EAE3D2;padding-top:14px">';
      h += '<p style="font-weight:700;color:#0A1E33" data-ar="' + (i + 1) + '. ' + A.esc(q.q_ar) + '" data-en="' + (i + 1) + '. ' + A.esc(q.q_en || q.q_ar) + '">' + (i + 1) + '. ' + A.esc(q.q_ar) + '</p>';
      for (var j = 0; j < q.o_ar.length; j++) {
        h += '<label style="display:block;padding:6px 0;font-size:.95em">';
        h += '<input type="radio" name="q' + i + '" value="' + j + '"> ';
        h += '<span data-ar="' + A.esc(q.o_ar[j]) + '" data-en="' + A.esc((q.o_en && q.o_en[j]) || q.o_ar[j]) + '">' + A.esc(q.o_ar[j]) + '</span>';
        h += '</label>';
      }
      h += '</div>';
    }
    h += '<button class="btn btn-gold" type="button" id="acSubmit">' + T('سلّم الامتحان', 'Submit the exam') + '</button>';
    h += '</form>';
    h += '<div id="acResult"></div>';
    h += '</div>';
    A.$('acExam').innerHTML = h;
    A.relang();
    A.$('acSubmit').onclick = function () { grade(tr, l); };
    show('acExam');
  }

  function grade(tr, l) {
    var correct = 0, answers = [], i, j;
    for (i = 0; i < l.quiz.length; i++) {
      var picked = -1;
      for (j = 0; j < l.quiz[i].o_ar.length; j++) {
        var el = document.getElementsByName('q' + i)[j];
        if (el && el.checked) picked = j;
      }
      answers.push(picked);
      if (picked === l.quiz[i].a) correct++;
    }
    var passed = correct >= PASS;
    if (passed) {
      var s = state();
      if (!s.tracks[tr.id]) s.tracks[tr.id] = { done: {} };
      if (!s.tracks[tr.id].done) s.tracks[tr.id].done = {};
      var prev = s.tracks[tr.id].done[l.id] ? s.tracks[tr.id].done[l.id].score : 0;
      s.tracks[tr.id].done[l.id] = { score: Math.max(prev, correct), at: new Date().getTime() };
      saveState(s);
    }
    var h = '<div class="add-msg on ' + (passed ? 'ok' : 'err') + '" style="display:block">';
    h += '<b>' + T('نتيجتك: ' + correct + ' من ' + l.quiz.length, 'Your score: ' + correct + ' of ' + l.quiz.length) + '</b><br>';
    h += passed
      ? T('نجحت في الدرس، واتسجل في تقدمك.', 'You passed the lesson and it is recorded in your progress.')
      : T('مش كفاية للنجاح. اقرأ الشرح تحت وحاول تاني — مفيش حد ليه عدد محاولات.', 'Not enough to pass. Read the notes below and try again; there is no attempt limit.');
    h += '</div>';
    h += '<h3>' + T('التصحيح', 'Answers') + '</h3>';
    for (i = 0; i < l.quiz.length; i++) {
      var q = l.quiz[i];
      var ok = answers[i] === q.a;
      h += '<div class="add-panel" style="border-top-color:' + (ok ? '#4E8A61' : '#B4553F') + '">';
      h += '<p style="font-weight:700;margin:0 0 6px">' + (i + 1) + '. <span data-ar="' + A.esc(q.q_ar) + '" data-en="' + A.esc(q.q_en || q.q_ar) + '">' + A.esc(q.q_ar) + '</span> ' +
        (ok ? '<span class="add-badge add-badge-ok">' + T('صح', 'Correct') + '</span>' : '<span class="add-badge add-badge-err">' + T('غلط', 'Wrong') + '</span>') + '</p>';
      h += '<p class="small" style="margin:0 0 4px">' + T('الإجابة الصح: ', 'Correct answer: ') +
        '<span data-ar="' + A.esc(q.o_ar[q.a]) + '" data-en="' + A.esc((q.o_en && q.o_en[q.a]) || q.o_ar[q.a]) + '">' + A.esc(q.o_ar[q.a]) + '</span></p>';
      h += '<p class="small" style="margin:0" data-ar="' + A.esc(q.w_ar) + '" data-en="' + A.esc(q.w_en || q.w_ar) + '">' + A.esc(q.w_ar) + '</p>';
      h += '</div>';
    }
    h += '<p><a class="btn btn-ghost" href="#/' + A.esc(tr.id) + '/' + A.esc(l.id) + '/exam">' + T('حاول تاني', 'Try again') + '</a> ';
    h += '<a class="btn btn-gold" href="#/' + A.esc(tr.id) + '">' + T('رجوع للمسار', 'Back to the track') + '</a></p>';
    var box = A.$('acResult');
    box.innerHTML = h;
    A.relang();
    if (passed) {
      /* refresh the track view quietly so progress is current */
      setTimeout(function () {
        var keep = box.innerHTML;
        viewTrack(tr.id);
        show('acExam');
        A.$('acResult').innerHTML = keep;
        A.relang();
      }, 10);
    }
    window.scrollTo(0, A.$('acResult').offsetTop - 40);
  }

  /* ---------- progress record ---------- */
  function viewCert(tid) {
    var tr = trackById(tid);
    if (!tr) { location.hash = '#/'; return; }
    var dn = doneCount(tr), total = tr.lessons.length;
    if (!total || dn < total) { location.hash = '#/' + tr.id; return; }
    var s = state();
    var h = '<p><a href="#/' + A.esc(tr.id) + '" data-ar="رجوع للمسار" data-en="Back to the track">&larr; رجوع للمسار</a></p>';
    h += '<div class="add-panel add-noprint">';
    h += '<h2 style="margin-top:0">' + T('سجل التقدّم', 'Progress record') + '</h2>';
    h += '<div class="add-field"><label for="certName" data-ar="اكتب اسمك زي ما تحب يظهر في سجل التقدّم" data-en="Type your name as you want it in the progress record">اكتب اسمك زي ما تحب يظهر في سجل التقدّم</label>';
    h += '<input type="text" id="certName" class="add-input" maxlength="60" value="' + A.esc(s.name || '') + '"></div>';
    h += '<button class="btn btn-gold" type="button" id="certMake">' + T('اعرض سجل التقدّم', 'Show the progress record') + '</button> ';
    h += '<button class="btn btn-dark" type="button" id="certPrint">' + T('اطبع / احفظ PDF', 'Print / save as PDF') + '</button>';
    h += '<div class="add-msg" id="certMsg"></div>';
    h += '</div>';
    h += '<div id="certSheet"></div>';
    A.$('acCert').innerHTML = h;
    A.relang();
    show('acCert');
    A.$('certMake').onclick = function () { makeSheet(tr); };
    A.$('certPrint').onclick = function () {
      if (!A.$('certSheet') || !A.$('certSheet').innerHTML) makeSheet(tr);
      setTimeout(function () { window.print(); }, 120);
    };
    if (s.name) makeSheet(tr);
  }

  function makeSheet(tr) {
    var name = String((A.$('certName') && A.$('certName').value) || '').replace(/\s+/g, ' ').replace(/^ | $/g, '');
    var m = A.$('certMsg');
    if (name.length < 3) {
      if (m) { m.className = 'add-msg on err'; m.innerHTML = T('اكتب اسمك الأول (٣ حروف على الأقل).', 'Type your name first (at least 3 letters).'); A.relang(); }
      return;
    }
    if (m) m.className = 'add-msg';
    var s = state();
    s.name = name;
    saveState(s);
    var today = A.todayISO();
    var serial = 'SERU-' + tr.id.toUpperCase().slice(0, 6) + '-' + A.sha256Text(name + '|' + tr.id + '|' + today).slice(0, 8).toUpperCase();
    var h = '';
    h += '<div class="cert-sheet" id="certPrintArea">';
    h += '<div class="cert-top"><img src="assets/logo-gold.png" width="54" height="54" alt=""><span class="cert-brand">سرو · SERU</span></div>';
    h += '<p class="cert-kicker" data-ar="منصة سرو للخدمات القانونية" data-en="SERU legal platform">منصة سرو للخدمات القانونية</p>';
    h += '<h2 class="cert-title" data-ar="سجل تقدّم — كورس مجاني" data-en="Progress record — free course">سجل تقدّم — كورس مجاني</h2>';
    h += '<p class="cert-line" data-ar="سجل تقدّم على منصة سرو باسم" data-en="A progress record on SERU for">تشهد منصة سرو بأن</p>';
    h += '<p class="cert-name">' + A.esc(name) + '</p>';
    h += '<p class="cert-line" data-ar="في مسار" data-en="in the track">أتمّ بنجاح مسار</p>';
    h += '<p class="cert-track" data-ar="' + A.esc(tr.title_ar) + '" data-en="' + A.esc(tr.title_en) + '">' + A.esc(tr.title_ar) + '</p>';
    h += '<p class="cert-line" data-ar="' + A.esc('عدد الدروس: ' + tr.lessons.length + ' · الساعات التقديرية: ' + tr.hours) + '" data-en="' + A.esc('Lessons: ' + tr.lessons.length + ' · Estimated hours: ' + tr.hours) + '">' + A.esc('عدد الدروس: ' + tr.lessons.length + ' · الساعات التقديرية: ' + tr.hours) + '</p>';
    h += '<p class="cert-line">' + A.esc(A.fmtDate(today)) + ' · <span class="add-mono">' + A.esc(serial) + '</span></p>';
    h += '<div class="cert-note">';
    h += '<p data-ar="سجل تقدّم لكورس مجاني على منصة سرو، بيوضح الدروس والامتحانات اللي عدّاها صاحب الاسم على المنصة." data-en="A progress record for a free SERU course, showing the lessons and exams the named person passed on the platform.">سجل تقدّم لكورس مجاني على منصة سرو، بيوضح الدروس والامتحانات اللي عدّاها صاحب الاسم على المنصة.</p>';
    h += '<p data-ar="سرو نطاق تدريبي مجاني على المنصة — كورسات ومنهج بتذاكره — مش جهة اعتماد ومش بتدي شهادات، والكورسات مش بديل عن الدراسة أو أي تدريب رسمي." data-en="SERU is a free training space on the platform — courses and a syllabus to study — not an accreditation body and it does not issue certificates; the courses are not a substitute for study or any official training.">سرو نطاق تدريبي مجاني على المنصة — كورسات ومنهج بتذاكره — مش جهة اعتماد ومش بتدي شهادات، والكورسات مش بديل عن الدراسة أو أي تدريب رسمي.</p>';
    h += '<p data-ar="الاسم مكتوب بواسطة الطالب، وسرو مش بتراجع هويته." data-en="The name is typed by the student; SERU does not verify their identity.">الاسم مكتوب بواسطة الطالب، وسرو مش بتراجع هويته.</p>';
    h += '</div>';
    h += '<div class="cert-foot"><span data-ar="seru-eg.github.io" data-en="seru-eg.github.io">seru-eg.github.io</span><span class="add-mono">' + A.esc(serial) + '</span></div>';
    h += '</div>';
    A.$('certSheet').innerHTML = h;
    A.relang();
  }

  /* ---------- mock trial ---------- */
  var trial = null;

  function trialById(id) {
    var list = data().mockTrials || [], i;
    for (i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }
  function roleById(tr, id) {
    for (var i = 0; i < tr.roles.length; i++) if (tr.roles[i].id === id) return tr.roles[i];
    return null;
  }

  function viewTrial(id, roleId) {
    var tr = trialById(id);
    if (!tr) { location.hash = '#/'; return; }
    if (!roleId) {
      var h = '<p><a href="#/" data-ar="كل المسارات" data-en="All tracks">&larr; كل المسارات</a></p>';
      h += '<div class="add-panel">';
      h += '<h2 style="margin-top:0" data-ar="' + A.esc(tr.title_ar) + '" data-en="' + A.esc(tr.title_en) + '">' + A.esc(tr.title_ar) + '</h2>';
      h += '<p data-ar="' + A.esc(tr.intro_ar) + '" data-en="' + A.esc(tr.intro_en) + '">' + A.esc(tr.intro_ar) + '</p>';
      h += '<p class="small">' + T('اختار دورك. كل مرحلة فيها كلام القاضي واختيارات، والاختيار الصح بياخد ٣ نقط.', 'Pick your role. Each stage has the judge’s words and a set of choices; the best choice takes 3 points.') + '</p>';
      h += '</div>';
      h += '<div class="add-grid">';
      for (var i = 0; i < tr.roles.length; i++) {
        var r = tr.roles[i];
        h += '<div class="add-col"><div class="add-panel">';
        h += '<h3 style="margin-top:0" data-ar="' + A.esc(r.title_ar) + '" data-en="' + A.esc(r.title_en) + '">' + A.esc(r.title_ar) + '</h3>';
        h += '<p data-ar="' + A.esc(r.brief_ar) + '" data-en="' + A.esc(r.brief_en) + '">' + A.esc(r.brief_ar) + '</p>';
        h += '<a class="btn btn-gold" href="#/trial/' + A.esc(tr.id) + '/' + A.esc(r.id) + '">' + T('ابدأ بهذا الدور', 'Start with this role') + '</a>';
        h += '</div></div>';
      }
      h += '</div>';
      A.$('acTrial').innerHTML = h;
      A.relang();
      show('acTrial');
      return;
    }
    var role = roleById(tr, roleId);
    if (!role) { location.hash = '#/trial/' + tr.id; return; }
    if (!trial || trial.id !== id || trial.role !== roleId) {
      trial = { id: id, role: roleId, stage: 0, pts: 0, notes: [] };
    }
    renderStage(tr, role);
    show('acTrial');
  }

  function renderStage(tr, role) {
    var st = role.stages[trial.stage];
    if (!st) { renderTrialResult(tr, role); return; }
    var h = '<p><a href="#/trial/' + A.esc(tr.id) + '" data-ar="تغيير الدور" data-en="Change role">&larr; تغيير الدور</a></p>';
    h += '<div class="add-panel">';
    h += '<p class="trial-step">' + T('المرحلة ' + (trial.stage + 1) + ' من ' + role.stages.length, 'Stage ' + (trial.stage + 1) + ' of ' + role.stages.length) +
      ' · ' + T('نقطتك: ' + trial.pts, 'Your points: ' + trial.pts) + '</p>';
    h += '<div class="trial-court">';
    h += '<p class="who">' + T('القاضي', 'The judge') + '</p>';
    h += '<p class="said" data-ar="' + A.esc(st.judge_ar) + '" data-en="' + A.esc(st.judge_en || st.judge_ar) + '">' + A.esc(st.judge_ar) + '</p>';
    h += '<p class="ask" data-ar="' + A.esc(st.prompt_ar) + '" data-en="' + A.esc(st.prompt_en || st.prompt_ar) + '">' + A.esc(st.prompt_ar) + '</p>';
    h += '</div>';
    h += '<div id="trialOpts">';
    for (var i = 0; i < st.options.length; i++) {
      h += '<button class="trial-opt" type="button" data-i="' + i + '"><span data-ar="' + A.esc(st.options[i].t_ar) + '" data-en="' + A.esc(st.options[i].t_en || st.options[i].t_ar) + '">' + A.esc(st.options[i].t_ar) + '</span></button>';
    }
    h += '</div>';
    h += '<div id="trialFb"></div>';
    h += '</div>';
    A.$('acTrial').innerHTML = h;
    A.relang();
    var btns = A.$('trialOpts').getElementsByTagName('button'), j;
    for (j = 0; j < btns.length; j++) {
      btns[j].onclick = function () {
        var k = parseInt(this.getAttribute('data-i'), 10);
        pickOption(tr, role, st, k);
      };
    }
  }

  function pickOption(tr, role, st, k) {
    var opt = st.options[k], btns = A.$('trialOpts').getElementsByTagName('button'), j;
    for (j = 0; j < btns.length; j++) btns[j].disabled = true;
    trial.pts += opt.pts;
    trial.notes.push({ stage: trial.stage, t_ar: opt.t_ar, t_en: opt.t_en, pts: opt.pts, fb_ar: opt.fb_ar, fb_en: opt.fb_en });
    trial.stage++;
    var last = trial.stage >= role.stages.length;
    var h = '<div class="trial-fb">';
    h += '<p style="margin:0 0 6px"><b data-ar="' + A.esc(opt.pts > 0 ? 'اختيار سليم' : 'اختيار محتاج مراجعة') + '" data-en="' + A.esc(opt.pts > 0 ? 'A sound choice' : 'A choice to review') + '">' + A.esc(opt.pts > 0 ? 'اختيار سليم' : 'اختيار محتاج مراجعة') + '</b><span class="pts">+' + opt.pts + '</span></p>';
    h += '<p style="margin:0" data-ar="' + A.esc(opt.fb_ar) + '" data-en="' + A.esc(opt.fb_en || opt.fb_ar) + '">' + A.esc(opt.fb_ar) + '</p>';
    h += '</div>';
    h += '<button class="btn btn-gold" type="button" id="trialNext">' + (last ? T('شوف التقييم', 'See the assessment') : T('المرحلة التالية', 'Next stage')) + '</button>';
    A.$('trialFb').innerHTML = h;
    A.relang();
    A.$('trialNext').onclick = function () {
      if (last) renderTrialResult(tr, role);
      else renderStage(tr, role);
    };
  }

  function renderTrialResult(tr, role) {
    var max = role.stages.length * 3;
    var pctScore = max ? Math.round(trial.pts * 100 / max) : 0;
    var band, bandEn;
    if (pctScore >= 80) { band = 'ممتاز'; bandEn = 'Excellent'; }
    else if (pctScore >= 60) { band = 'جيد'; bandEn = 'Good'; }
    else if (pctScore >= 40) { band = 'مقبول'; bandEn = 'Fair'; }
    else { band = 'محتاج مراجعة'; bandEn = 'Needs review'; }

    var s = state();
    if (!s.trials) s.trials = {};
    var key = tr.id + ':' + role.id;
    if (!s.trials[key] || trial.pts > s.trials[key]) s.trials[key] = trial.pts;
    saveState(s);

    var h = '<p><a href="#/trial/' + A.esc(tr.id) + '" data-ar="رجوع للقاعة" data-en="Back to the courtroom">&larr; رجوع للقاعة</a></p>';
    h += '<div class="add-panel" style="border-top-color:#0A1E33">';
    h += '<h2 style="margin-top:0">' + T('التقييم', 'Assessment') + '</h2>';
    h += '<p><span class="add-badge add-badge-navy">' + T('نقطتك: ' + trial.pts + ' من ' + max, 'Your points: ' + trial.pts + ' of ' + max) + '</span> ';
    h += '<span class="add-badge">' + T(band + ' · ' + pctScore + '%', bandEn + ' · ' + pctScore + '%') + '</span></p>';
    h += '<p class="small">' + T('أفضل نتيجة ليك في الدور ده: ' + s.trials[key] + ' من ' + max, 'Your best score in this role: ' + s.trials[key] + ' of ' + max) + '</p>';
    h += '<div class="add-bar"><i style="width:' + pctScore + '%"></i></div>';
    h += '<h3>' + T('ملاحظات على كل مرحلة', 'Notes on each stage') + '</h3>';
    for (var i = 0; i < trial.notes.length; i++) {
      var n = trial.notes[i];
      h += '<div class="add-panel" style="border-top-color:' + (n.pts >= 3 ? '#4E8A61' : (n.pts >= 1 ? '#C8A45C' : '#B4553F')) + '">';
      h += '<p style="margin:0 0 6px;font-weight:700">' + T('المرحلة ' + (n.stage + 1), 'Stage ' + (n.stage + 1)) + ' <span class="add-badge">+' + n.pts + '</span></p>';
      h += '<p class="small" style="margin:0 0 6px" data-ar="' + A.esc(n.t_ar) + '" data-en="' + A.esc(n.t_en || n.t_ar) + '">' + A.esc(n.t_ar) + '</p>';
      h += '<p class="small" style="margin:0" data-ar="' + A.esc(n.fb_ar) + '" data-en="' + A.esc(n.fb_en || n.fb_ar) + '">' + A.esc(n.fb_ar) + '</p>';
      h += '</div>';
    }
    h += '<p class="small">' + T('المحاكاة تدريب على الترتيب والحجة، ومش بديل عن قاعة حقيقية أو إشراف محامي.', 'The simulation trains order and argument; it is no substitute for a real courtroom or a lawyer’s supervision.') + '</p>';
    h += '<p><button class="btn btn-gold" type="button" id="trialAgain">' + T('جرّب تاني', 'Try again') + '</button> ';
    h += '<a class="btn btn-ghost" href="#/trial/' + A.esc(tr.id) + '">' + T('دور تاني', 'Another role') + '</a> ';
    h += '<a class="btn btn-ghost" href="#/">' + T('الأكاديمية', 'The academy') + '</a></p>';
    h += '</div>';
    A.$('acTrial').innerHTML = h;
    A.relang();
    A.$('trialAgain').onclick = function () {
      trial = { id: tr.id, role: role.id, stage: 0, pts: 0, notes: [] };
      renderStage(tr, role);
    };
    window.scrollTo(0, 0);
  }

  /* ---------- router ---------- */
  function route() {
    var hash = String(location.hash || '').replace(/^#\/?/, '');
    var p = hash ? hash.split('/') : [];
    if (!p.length || !p[0]) { viewHome(); show('acHome'); return; }
    if (p[0] === 'certificate') { viewCert(p[1] || (data().tracks[0] && data().tracks[0].id)); return; }
    if (p[0] === 'trial') { viewTrial(p[1], p[2]); return; }
    if (p[1] && p[2] === 'exam') { viewExam(p[0], p[1]); return; }
    if (p[1]) { viewLesson(p[0], p[1]); return; }
    viewTrack(p[0]);
  }

  A.onReady(function () {
    if (!A.$('acHome')) return;
    A.track('/academy.html');
    if (!window.SERU_ACADEMY) {
      A.$('acHome').innerHTML = '<div class="add-empty">' + T('بيانات الأكاديمية مش محمّلة.', 'Academy data is not loaded.') + '</div>';
      A.relang();
      return;
    }
    if (A.qs('demo') === '1') {
      /* عرض تجريبي: يسجل كل الدروس كأنها ناجحة عشان سجل التقدّم يبان */
      var s0 = state();
      var t0 = data().tracks[0];
      if (t0) {
        if (!s0.tracks[t0.id]) s0.tracks[t0.id] = { done: {} };
        for (var i0 = 0; i0 < t0.lessons.length; i0++) s0.tracks[t0.id].done[t0.lessons[i0].id] = { score: 5, at: new Date().getTime() };
        if (!s0.name) s0.name = 'طالب سرو التجريبي';
        saveState(s0);
      }
    }
    if (window.addEventListener) window.addEventListener('hashchange', route);
    route();
    var sel = A.$('langSel');
    if (sel && sel.addEventListener) sel.addEventListener('change', function () { setTimeout(route, 60); });
  });
})();
