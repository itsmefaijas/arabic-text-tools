/* Arabic text helpers. Browser: window.Ar. Node: require('./ar.js'). */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Ar = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var TASHKEEL = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06DC\u06DF-\u06E8\u06EA-\u06ED]/g, TATWEEL = /\u0640/g;
  function stripTashkeel(s) { return String(s || '').replace(TASHKEEL, ''); }
  function stripTatweel(s) { return String(s || '').replace(TATWEEL, ''); }
  /** normalise for search/matching. o: {alef, yaa, taa, hamza, persian} default all true except taa */
  function normalize(s, o) {
    o = Object.assign({ alef: true, yaa: true, taa: false, hamza: true, persian: true }, o || {});
    s = stripTatweel(stripTashkeel(s));
    if (o.alef) s = s.replace(/[\u0622\u0623\u0625\u0671]/g, '\u0627');
    if (o.yaa) s = s.replace(/\u0649/g, '\u064A');
    if (o.taa) s = s.replace(/\u0629/g, '\u0647');
    if (o.hamza) s = s.replace(/\u0624/g, '\u0648').replace(/\u0626/g, '\u064A');
    if (o.persian) s = s.replace(/\u06A9/g, '\u0643').replace(/[\u06CC\u06D2]/g, '\u064A');
    return s;
  }
  var SETS = { western: '0123456789', arabic: '٠١٢٣٤٥٦٧٨٩', persian: '۰۱۲۳۴۵۶۷۸۹' };
  /** convert any digits to the target set; decimal separators ٫ and thousands ٬ follow */
  function digits(s, to) {
    var t = SETS[to] || SETS.western;
    s = String(s || '').replace(/[0-9\u0660-\u0669\u06F0-\u06F9]/g, function (d) { var c = d.charCodeAt(0), n = c <= 57 ? c - 48 : c <= 0x0669 ? c - 0x0660 : c - 0x06F0; return t[n]; });
    return to === 'western' ? s.replace(/\u066B/g, '.').replace(/\u066C/g, ',') : s;
  }
  var TR = { 'ا': 'a', 'أ': 'a', 'إ': 'i', 'آ': 'aa', 'ٱ': 'a', 'ب': 'b', 'ت': 't', 'ث': 'th', 'ج': 'j', 'ح': 'h', 'خ': 'kh', 'د': 'd', 'ذ': 'dh', 'ر': 'r', 'ز': 'z', 'س': 's', 'ش': 'sh', 'ص': 's', 'ض': 'd', 'ط': 't', 'ظ': 'z', 'ع': "'", 'غ': 'gh', 'ف': 'f', 'ق': 'q', 'ك': 'k', 'ل': 'l', 'م': 'm', 'ن': 'n', 'ه': 'h', 'و': 'w', 'ي': 'y', 'ى': 'a', 'ة': 'a', 'ء': "'", 'ؤ': "'", 'ئ': "'", 'پ': 'p', 'چ': 'ch', 'گ': 'g', 'ڤ': 'v', 'ک': 'k', 'ی': 'y', '،': ',', '؛': ';', '؟': '?' };
  var TRS = { 'ح': 'ḥ', 'ص': 'ṣ', 'ض': 'ḍ', 'ط': 'ṭ', 'ظ': 'ẓ', 'ع': 'ʿ', 'ء': 'ʾ', 'ؤ': 'ʾ', 'ئ': 'ʾ', 'آ': 'ā', 'ى': 'ā', 'ة': 'h' };
  var VOW = { '\u064E': 'a', '\u0650': 'i', '\u064F': 'u', '\u064B': 'an', '\u064D': 'in', '\u064C': 'un', '\u0652': '', '\u0670': 'ā' };
  /** simple romanisation; scholarly=true uses dots and macrons. Reads short vowels when present; shadda doubles. */
  function transliterate(s, scholarly) {
    var out = '', arr = Array.from(digits(String(s || ''), 'western'));
    for (var i = 0; i < arr.length; i++) {
      var ch = arr[i];
      if (ch === '\u0651') { out = out.replace(/(sh|th|kh|dh|gh|ch|[^aiuāīū])([aiuāīū]*)$/, '$1$1$2'); continue; }
      if (VOW[ch] != null) { out += VOW[ch]; continue; }
      if (ch === 'ل' && arr[i - 1] === 'ا' && (i < 2 || /\s/.test(arr[i - 2]))) { out = out.replace(/a$/, 'a') + 'l-'; continue; } // al-
      var c = (scholarly && TRS[ch]) || TR[ch];
      if (c == null) { out += TASHKEEL.test(ch) ? '' : ch; TASHKEEL.lastIndex = 0; continue; }
      if ((ch === 'و' || ch === 'ي') && /[bcdfghjklmnpqrstvwxyzḥṣḍṭẓʿʾ']$/i.test(out) && VOW[arr[i + 1]] == null && arr[i + 1] !== '\u0651') c = ch === 'و' ? (scholarly ? 'ū' : 'u') : (scholarly ? 'ī' : 'i');
      if (ch === 'ا' && /[bcdfghjklmnpqrstvwxyzḥṣḍṭẓʿʾ']$/i.test(out)) c = scholarly ? 'ā' : 'a';
      out += c;
    }
    return out.replace(/l-\s/g, 'l ');
  }
  function isArabicLetter(c) { return /[\u0621-\u064A\u0671-\u06D3\u06FA-\u06FF]/.test(c); }
  /** counts; words split on spaces/punctuation */
  function stats(s) {
    s = String(s || ''); var words = s.split(/[\s\u060C\u061B\u061F.,;:!?()«»"'\-]+/).filter(Boolean);
    var letters = Array.from(s).filter(isArabicLetter).length, sentences = (s.match(/[^.!?\u061F\n]+[.!?\u061F]+|[^.!?\u061F\n]+$/gm) || []).filter(function (x) { return x.trim(); }).length;
    var freq = {}; words.forEach(function (w) { var k = normalize(w); if (Array.from(k).some(isArabicLetter)) freq[k] = (freq[k] || 0) + 1; });
    var top = Object.keys(freq).map(function (k) { return [k, freq[k]]; }).sort(function (a, b) { return b[1] - a[1] || (a[0] < b[0] ? -1 : 1); }).slice(0, 10);
    return { chars: Array.from(s).length, letters: letters, words: words.length, sentences: sentences, tashkeel: (s.match(TASHKEEL) || []).length, top: top };
  }
  /* Presentation forms for apps without Arabic shaping (older design tools, some game engines). */
  var FORMS = { 0x0621: [0xFE80], 0x0622: [0xFE81, 2], 0x0623: [0xFE83, 2], 0x0624: [0xFE85, 2], 0x0625: [0xFE87, 2], 0x0626: [0xFE89, 4], 0x0627: [0xFE8D, 2], 0x0628: [0xFE8F, 4], 0x0629: [0xFE93, 2], 0x062A: [0xFE95, 4], 0x062B: [0xFE99, 4], 0x062C: [0xFE9D, 4], 0x062D: [0xFEA1, 4], 0x062E: [0xFEA5, 4], 0x062F: [0xFEA9, 2], 0x0630: [0xFEAB, 2], 0x0631: [0xFEAD, 2], 0x0632: [0xFEAF, 2], 0x0633: [0xFEB1, 4], 0x0634: [0xFEB5, 4], 0x0635: [0xFEB9, 4], 0x0636: [0xFEBD, 4], 0x0637: [0xFEC1, 4], 0x0638: [0xFEC5, 4], 0x0639: [0xFEC9, 4], 0x063A: [0xFECD, 4], 0x0641: [0xFED1, 4], 0x0642: [0xFED5, 4], 0x0643: [0xFED9, 4], 0x0644: [0xFEDD, 4], 0x0645: [0xFEE1, 4], 0x0646: [0xFEE5, 4], 0x0647: [0xFEE9, 4], 0x0648: [0xFEED, 2], 0x0649: [0xFEEF, 2], 0x064A: [0xFEF1, 4] };
  var LAM_ALEF = { 0x0622: 0xFEF5, 0x0623: 0xFEF7, 0x0625: 0xFEF9, 0x0627: 0xFEFB };
  function nForms(c) { var f = FORMS[c]; return f ? (f[1] || 1) : 0; }
  /** shape letters into joined presentation forms (logical order kept) */
  function shape(s) {
    var a = Array.from(stripTashkeel(String(s || ''))).map(function (c) { return c.codePointAt(0); }), out = [];
    for (var i = 0; i < a.length; i++) {
      var c = a[i], prev = a[i - 1], next = a[i + 1];
      if (!FORMS[c]) { out.push(c); continue; }
      var joinPrev = prev != null && nForms(prev) === 4;
      if (c === 0x0644 && LAM_ALEF[next]) { out.push(LAM_ALEF[next] + (joinPrev ? 1 : 0)); i++; continue; }
      var n = nForms(c), joinNext = n === 4 && next != null && nForms(next) >= 2, base = FORMS[c][0], f;
      if (n === 1) f = base; else if (joinPrev && joinNext) f = base + 3; else if (joinPrev) f = base + 1; else if (joinNext) f = base + 2; else f = base;
      out.push(f);
    }
    return String.fromCodePoint.apply(null, out);
  }
  /** visual order for left-to-right-only apps: shape, then reverse each line keeping Latin/number runs readable */
  function visual(s) {
    return String(s || '').split('\n').map(function (line) {
      var parts = shape(line).match(/[A-Za-z0-9.,%:+\-\/@#_]+(?:\s+[A-Za-z0-9.,%:+\-\/@#_]+)*|[\s\S]/g) || [];
      return parts.reverse().map(function (p) { return p.length > 1 ? p : ({ '(': ')', ')': '(', '[': ']', ']': '[', '«': '»', '»': '«' }[p] || p); }).join('');
    }).join('\n');
  }
  return { stripTashkeel: stripTashkeel, stripTatweel: stripTatweel, normalize: normalize, digits: digits, transliterate: transliterate, stats: stats, shape: shape, visual: visual };
});
