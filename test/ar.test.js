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
