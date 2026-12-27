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
    keyboard: 'For text typed with the wrong keyboard: English keys become the Arabic letters on the same keys, or Arabic letters go back to English.',
    arabizi: 'Turns chat Arabic written with Latin letters and numbers (3 = ع, 7 = ح, 5 = خ, 2 = ء) into Arabic letters. Short vowels are a guess, so read it through.',
    marks: 'Adds an invisible right-to-left mark at the start of each line, so Arabic with English or numbers keeps its order when pasted into WhatsApp or Instagram.',
    unmark: 'Removes invisible direction marks that can break searches and spreadsheets.',
    onlyAr: 'Keeps the Arabic parts, one per line.', onlyEn: 'Keeps the English and number parts, one per line.',
    visual: 'Joins the letters and reverses them, for older design tools and game engines that show Arabic as separate, backwards letters. Do not use this for websites or normal apps.'
  };
  try { var saved = localStorage.getItem(KEY); if (saved) $('input').value = saved; } catch (e) {}
  function run(op) {
    var s = $('input').value, r;
    if (op === 'tashkeel') r = A.stripTashkeel(s); else if (op === 'tatweel') r = A.stripTatweel(s); else if (op === 'normalize') r = A.normalize(s);
    else if (op === 'western' || op === 'arabic' || op === 'persian') r = A.digits(s, op); else if (op === 'latin') r = A.transliterate(s); else if (op === 'scholar') r = A.transliterate(s, true);
    else if (op === 'visual') r = A.visual(s);
    else if (op === 'keyboard') r = A.fixKeyboard(s); else if (op === 'arabizi') r = A.arabizi(s); else if (op === 'marks') r = A.rtlMarks(s); else if (op === 'unmark') r = A.stripMarks(s);
    else if (op === 'onlyAr') r = A.split(s).arabic.join('\n'); else if (op === 'onlyEn') r = A.split(s).latin.join('\n');
    $('output').value = r; $('output').dir = op === 'latin' || op === 'scholar' || op === 'visual' || op === 'onlyEn' || (op === 'keyboard' && !/[\u0600-\u06FF]/.test(r)) ? 'ltr' : 'rtl'; $('help').textContent = HELP[op];
  }
  function stats() {
    var s = A.stats($('input').value), box = $('stats'); box.textContent = '';
    [['Words', s.words], ['Arabic letters', s.letters], ['Characters', s.chars], ['Sentences', s.sentences], ['Tashkeel marks', s.tashkeel]].forEach(function (x) { var d = document.createElement('div'), b = document.createElement('b'); b.textContent = x[1]; d.appendChild(b); d.appendChild(document.createTextNode(x[0])); box.appendChild(d); });
    var ol = $('top'); ol.textContent = ''; s.top.forEach(function (t) { var li = document.createElement('li'); li.textContent = t[0] + ' (' + t[1] + ')'; ol.appendChild(li); });
    try { localStorage.setItem(KEY, $('input').value); } catch (e) {}
  }
  Array.prototype.forEach.call(document.querySelectorAll('[data-op]'), function (b) { b.onclick = function () { run(b.dataset.op); }; });
  function find() {
    var t = $('input').value, hits = A.findAll(t, $('q').value), box = $('found'); box.textContent = '';
    if (!$('q').value.trim()) { $('qOut').textContent = ''; return; }
    $('qOut').textContent = hits.length ? hits.length + ' match' + (hits.length > 1 ? 'es' : '') + ' found.' : 'No matches.';
    var at = 0; hits.forEach(function (h) { box.appendChild(document.createTextNode(t.slice(at, h.start))); var m = document.createElement('mark'); m.textContent = t.slice(h.start, h.end); box.appendChild(m); at = h.end; });
    if (hits.length) box.appendChild(document.createTextNode(t.slice(at)));
  }
  $('input').addEventListener('input', function () { stats(); find(); }); $('q').addEventListener('input', find);
  $('csv').onclick = function () { var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\uFEFF' + A.linesCsv($('input').value)], { type: 'text/csv;charset=utf-8' })); a.download = 'arabic-lines.csv'; document.body.appendChild(a); a.click(); a.remove(); };
  $('copy').onclick = function () { navigator.clipboard.writeText($('output').value).then(function () { $('copy').textContent = 'Copied'; setTimeout(function () { $('copy').textContent = 'Copy'; }, 1200); }); };
  $('use').onclick = function () { $('input').value = $('output').value; stats(); };
  stats(); run('tashkeel');
})();
