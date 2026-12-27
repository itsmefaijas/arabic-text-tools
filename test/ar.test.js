const test = require('node:test');
const assert = require('node:assert/strict');
const A = require('../ar.js');
test('tashkeel, tatweel, normalise', () => {
  assert.equal(A.stripTashkeel('بِسْمِ اللَّهِ'), 'بسم الله');
  assert.equal(A.stripTatweel('مـــرحبا'), 'مرحبا');
  assert.equal(A.normalize('أَحْمَد إِلَى مُسْتَشْفَى'), 'احمد الي مستشفي');
  assert.equal(A.normalize('مدرسة', { taa: true }), 'مدرسه');
  assert.equal(A.normalize('کتاب فارسی'), 'كتاب فارسي');
});
test('digits', () => {
  assert.equal(A.digits('OMR 12.5 / ٣٤', 'arabic'), 'OMR ١٢.٥ / ٣٤');
  assert.equal(A.digits('٢٠٢٦٫٥ و ۱۲', 'western'), '2026.5 و 12');
  assert.equal(A.digits('968', 'persian'), '۹۶۸');
});
test('transliteration', () => {
  assert.equal(A.transliterate('محمد'), 'mhmd');
  assert.equal(A.transliterate('مُحَمَّد'), 'muhammad');
  assert.equal(A.transliterate('السلام عليكم'), "al-slam 'likm");
  assert.equal(A.transliterate('حمد', true), 'ḥmd');
  assert.equal(A.transliterate('كتاب'), 'ktab');
});
test('stats', () => {
  const s = A.stats('مرحبا بكم. أهلاً وسهلاً بكم!');
  assert.equal(s.words, 5); assert.equal(s.sentences, 2); assert.deepEqual(s.top[0], ['بكم', 2]); assert.equal(s.tashkeel, 2);
});
test('shaping and visual order', () => {
  assert.equal(A.shape('سلام'), '\uFEB3\uFEFC\uFEE1');
  assert.equal(A.shape('بيت'), '\uFE91\uFEF4\uFE96');
  assert.equal(A.shape('دار'), '\uFEA9\uFE8D\uFEAD'); // dal does not join forward
  assert.equal(A.shape('باب'), '\uFE91\uFE8E\uFE8F');
  assert.equal(A.visual('سلام'), '\uFEE1\uFEFC\uFEB3');
  assert.equal(A.visual('سعر 12 OMR'), '12 OMR ' + [...A.shape('سعر')].reverse().join(''));
});

test('wrong keyboard both ways', () => {
  assert.equal(A.fixKeyboard('hgsghl ugd;l'), 'السلام عليكم');
  assert.equal(A.fixKeyboard('l vpfh'), 'م رحبا');
  assert.equal(A.fixKeyboard('اثممخ'), 'hello');
  assert.equal(A.fixKeyboard('شمث', 'toLatin'), 'ale');
  assert.equal(A.fixKeyboard('fdj'), 'بيت');
});

test('arabizi', () => {
  assert.equal(A.arabizi('7abibi'), 'حبيبي');
  assert.equal(A.arabizi('mar7aba'), 'مرحبا');
  assert.equal(A.arabizi('shukran'), 'شكرن');
  assert.equal(A.arabizi('ana 3arabi'), 'انا عربي');
  assert.equal(A.arabizi("ma3'roor 5alas 2026!"), 'مغرور خلس 2026!');
});

test('find ignoring tashkeel and letter forms', () => {
  const t = 'بِسْمِ اللَّهِ، أحمد وإبراهيم واحمد';
  const r = A.findAll(t, 'احمد'); assert.equal(r.length, 2); assert.equal(t.slice(r[0].start, r[0].end), 'أحمد'); assert.equal(t.slice(r[1].start, r[1].end), 'احمد');
  const s = A.findAll(t, 'الله'); assert.equal(s.length, 1); assert.equal(t.slice(s[0].start, s[0].end), 'اللَّهِ');
  assert.equal(A.findAll(t, 'ابراهيم').length, 1); assert.deepEqual(A.findAll(t, ''), []);
});

test('marks, split, csv', () => {
  assert.equal(A.rtlMarks('مرحبا Ali\n\nسلام'), '\u200Fمرحبا Ali\n\n\u200Fسلام');
  assert.equal(A.stripMarks(A.rtlMarks('سلام')), 'سلام');
  assert.deepEqual(A.split('السعر OMR 12 فقط Thanks'), { arabic: ['السعر', 'فقط'], latin: ['OMR 12', 'Thanks'] });
  assert.equal(A.linesCsv('أحمد\n\nكتاب'), 'original,normalised,romanised\nأحمد,احمد,ahmd\nكتاب,كتاب,ktab\n');
});
