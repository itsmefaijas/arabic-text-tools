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
  /* Standard Arabic (101) keyboard on a US layout. */
  var KB = { q: 'ض', w: 'ص', e: 'ث', r: 'ق', t: 'ف', y: 'غ', u: 'ع', i: 'ه', o: 'خ', p: 'ح', '[': 'ج', ']': 'د', a: 'ش', s: 'س', d: 'ي', f: 'ب', g: 'ل', h: 'ا', j: 'ت', k: 'ن', l: 'م', ';': 'ك', "'": 'ط', z: 'ئ', x: 'ء', c: 'ؤ', v: 'ر', b: 'لا', n: 'ى', m: 'ة', ',': 'و', '.': 'ز', '/': 'ظ', '`': 'ذ', '?': '؟' };
  var KB_BACK = {}; Object.keys(KB).forEach(function (k) { if (KB[k].length === 1) KB_BACK[KB[k]] = k; });
  /**
   * Text typed with the wrong keyboard. "hgsghl ugd;l" (Arabic meant, English layout on) becomes "السلام عليكم",
   * and Arabic letters typed while English was meant go back to Latin. dir: 'toArabic', 'toLatin' or auto.
   */
  function fixKeyboard(s, dir) {
    s = String(s || '');
    if (!dir) dir = (s.match(/[\u0600-\u06FF]/g) || []).length > (s.match(/[A-Za-z]/g) || []).length ? 'toLatin' : 'toArabic';
    if (dir === 'toArabic') return Array.from(s).map(function (c) { var l = c.toLowerCase(); return KB[l] != null && !/[A-Z]/.test(c) || KB[l] != null && /[a-z]/i.test(c) ? KB[l] : c; }).join('');
    return s.replace(/لا/g, 'b').split('').map(function (c) { return KB_BACK[c] != null ? KB_BACK[c] : c; }).join('');
  }
  /** Arabizi (chat Arabic: 7abibi, 3arabi, mar7aba) to Arabic letters. A best guess: short vowels are not written in Arabic. */
  function arabizi(s) {
    var PAIRS = [["3'", 'غ'], ["7'", 'خ'], ["9'", 'ض'], ["6'", 'ظ'], ['kh', 'خ'], ['gh', 'غ'], ['sh', 'ش'], ['ch', 'ش'], ['th', 'ث'], ['dh', 'ذ'], ['aa', 'ا'], ['ee', 'ي'], ['ii', 'ي'], ['oo', 'و'], ['ou', 'و'], ['uu', 'و']];
    var ONE = { '2': 'ء', '3': 'ع', '5': 'خ', '6': 'ط', '7': 'ح', '8': 'ق', '9': 'ص', b: 'ب', t: 'ت', j: 'ج', g: 'ج', d: 'د', r: 'ر', z: 'ز', s: 'س', f: 'ف', q: 'ق', k: 'ك', l: 'ل', m: 'م', n: 'ن', h: 'ه', w: 'و', y: 'ي', v: 'ف', p: 'ب', x: 'كس', c: 'ك' };
    return String(s || '').split(/(\s+|[^A-Za-z0-9'\s]+)/).map(function (w) {
      if (!/[A-Za-z]/.test(w) || /^\d+$/.test(w)) return w;
      var low = w.toLowerCase(), out = '', i = 0;
      while (i < low.length) {
        var two = low.substr(i, 2), hit = PAIRS.filter(function (p) { return p[0] === two; })[0];
        if (hit) { out += hit[1]; i += 2; continue; }
        var c = low[i], first = i === 0, last = i === low.length - 1;
        if ('aeiou'.indexOf(c) >= 0) {
          if (first) out += 'ا';
          else if (c === 'i') out += 'ي';
          else if ((c === 'u' || c === 'o') && last) out += 'و';
          else if (last && c === 'a') out += 'ا';
          else if (last && c === 'e') out += 'ه';
        } else if (ONE[c]) out += ONE[c];
        i++;
      }
      return out;
    }).join('');
  }
  /** Character-by-character normal form, so matches can be mapped back to the original text. */
  function normChar(c) { if (TASHKEEL.test(c)) { TASHKEEL.lastIndex = 0; return ''; } TASHKEEL.lastIndex = 0; if (c === '\u0640') return ''; return normalize(c).toLowerCase(); }
  /** Find a word or phrase ignoring tashkeel, tatweel and alef/yaa/hamza forms. Returns [{ start, end }] in the original text. */
  function findAll(text, query) {
    var src = Array.from(String(text || '')), norm = '', map = [], pos = 0;
    src.forEach(function (c) { var n = normChar(c); for (var k = 0; k < n.length; k++) { norm += n[k]; map.push(pos); } pos += c.length; });
    var q = Array.from(String(query || '')).map(normChar).join('').trim(); if (!q) return [];
    var out = [], from = 0, at;
    while ((at = norm.indexOf(q, from)) >= 0) { var endIdx = map[at + q.length - 1], endChar = String(text).codePointAt(endIdx) > 0xFFFF ? 2 : 1; var e = endIdx + endChar; while (e < String(text).length && normChar(String(text)[e]) === '') e++; out.push({ start: map[at], end: e }); from = at + q.length; }
    return out;
  }
  /** Add a right-to-left mark at the start of every line, so mixed Arabic and English keeps its order in chat apps. */
  function rtlMarks(s) { return String(s || '').split('\n').map(function (l) { return l && l[0] !== '\u200F' ? '\u200F' + l : l; }).join('\n'); }
  function stripMarks(s) { return String(s || '').replace(/[\u200E\u200F\u202A-\u202E\u2066-\u2069\u061C]/g, ''); }
  /** Split text into its Arabic and Latin parts. */
  function split(s) { s = String(s || ''); return { arabic: (s.match(/[\u0600-\u06FF\u0750-\u077F][\u0600-\u06FF\u0750-\u077F\s\u064B-\u065F\u0640]*/g) || []).map(function (x) { return x.trim(); }).filter(Boolean), latin: (s.match(/[A-Za-z][A-Za-z0-9 .'-]*/g) || []).map(function (x) { return x.trim(); }).filter(Boolean) }; }
  /** Each line with its normalised form, as CSV for spreadsheet matching. */
  function linesCsv(s) { var q = function (v) { return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }; return ['original,normalised,romanised'].concat(String(s || '').split('\n').map(function (l) { return l.trim(); }).filter(Boolean).map(function (l) { return [q(l), q(normalize(l)), q(transliterate(l))].join(','); })).join('\n') + '\n'; }
  return { fixKeyboard: fixKeyboard, arabizi: arabizi, findAll: findAll, rtlMarks: rtlMarks, stripMarks: stripMarks, split: split, linesCsv: linesCsv, stripTashkeel: stripTashkeel, stripTatweel: stripTatweel, normalize: normalize, digits: digits, transliterate: transliterate, stats: stats, shape: shape, visual: visual };
});
