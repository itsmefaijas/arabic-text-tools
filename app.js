(function () {
  'use strict';
  var A = window.Ar, $ = function (id) { return document.getElementById(id); }, KEY = 'arabic-tools-text';
  var HELP = {
    tashkeel: 'Removes harakat such as fatha, kasra, damma, sukun, shadda and tanween.',
    tatweel: 'Removes the stretching character ـ used to make words longer.',
    normalize: 'Turns أ إ آ into ا, ى into ي, ؤ into و, ئ into ي and removes tashkeel, so searches and spreadsheets match.',
    western: 'Changes every digit to 0-9.', arabic: 'Changes every digit to Arabic-Indic ٠-٩.', persian: 'Changes every digit to Persian ۰-۹.',
    latin: 'Simple romanisation for names and quick reading; short vowels show only where the text has tashkeel.',
    scholar: 'Romanisation with dots and long-vowel marks (ḥ, ṣ, ʿ, ā).',
    visual: 'Joins the letters and reverses them, for older design tools and game engines that show Arabic as separate, backwards letters. Do not use this for websites or normal apps.'
  };
  try { var saved = localStorage.getItem(KEY); if (saved) $('input').value = saved; } catch (e) {}
  function run(op) {
    var s = $('input').value, r;
    if (op === 'tashkeel') r = A.stripTashkeel(s); else if (op === 'tatweel') r = A.stripTatweel(s); else if (op === 'normalize') r = A.normalize(s);
    else if (op === 'western' || op === 'arabic' || op === 'persian') r = A.digits(s, op); else if (op === 'latin') r = A.transliterate(s); else if (op === 'scholar') r = A.transliterate(s, true);
    else if (op === 'visual') r = A.visual(s);
    $('output').value = r; $('output').dir = op === 'latin' || op === 'scholar' || op === 'visual' ? 'ltr' : 'rtl'; $('help').textContent = HELP[op];
  }
  function stats() {
    var s = A.stats($('input').value), box = $('stats'); box.textContent = '';
    [['Words', s.words], ['Arabic letters', s.letters], ['Characters', s.chars], ['Sentences', s.sentences], ['Tashkeel marks', s.tashkeel]].forEach(function (x) { var d = document.createElement('div'), b = document.createElement('b'); b.textContent = x[1]; d.appendChild(b); d.appendChild(document.createTextNode(x[0])); box.appendChild(d); });
    var ol = $('top'); ol.textContent = ''; s.top.forEach(function (t) { var li = document.createElement('li'); li.textContent = t[0] + ' (' + t[1] + ')'; ol.appendChild(li); });
    try { localStorage.setItem(KEY, $('input').value); } catch (e) {}
  }
  Array.prototype.forEach.call(document.querySelectorAll('[data-op]'), function (b) { b.onclick = function () { run(b.dataset.op); }; });
  $('input').addEventListener('input', stats);
  $('copy').onclick = function () { navigator.clipboard.writeText($('output').value).then(function () { $('copy').textContent = 'Copied'; setTimeout(function () { $('copy').textContent = 'Copy'; }, 1200); }); };
  $('use').onclick = function () { $('input').value = $('output').value; stats(); };
  stats(); run('tashkeel');
})();
