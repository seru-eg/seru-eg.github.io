/* Homepage search. No data is sent or stored; read the translated HTML as displayed. */
(function () {
  'use strict';
  var input = document.getElementById('seru-query');
  var region = document.getElementById('seru-services');
  var noMatches = document.getElementById('seru-no-matches');
  var label = document.getElementById('seru-query-label');
  if (!input || !region || !noMatches || !label) { return; }
  var cards = region.getElementsByClassName('card');
  function normalize(value) {
    return value.toLowerCase().replace(/[\u064B-\u065F\u0670\u0640]/g, '')
      .replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/^\s+|\s+$/g, '');
  }
  function apply() {
    var terms = normalize(input.value).split(/\s+/);
    var total = 0, i, j, text, hit;
    for (i = 0; i < cards.length; i++) {
      text = normalize(cards[i].textContent || cards[i].innerText || '');
      hit = true;
      for (j = 0; j < terms.length; j++) {
        if (text.indexOf(terms[j]) === -1) { hit = false; break; }
      }
      if (hit) { cards[i].removeAttribute('hidden'); total++; }
      else { cards[i].setAttribute('hidden', ''); }
    }
    if (total) { noMatches.setAttribute('hidden', ''); }
    else { noMatches.removeAttribute('hidden'); }
  }
  input.addEventListener('input', apply, false);
  input.addEventListener('search', apply, false);
  var lang = document.getElementById('langSel');
  if (lang) { lang.addEventListener('change', function () { input.value = ''; apply(); }, false); }
  label.removeAttribute('hidden');
})();
