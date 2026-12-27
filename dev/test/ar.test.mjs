import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { count, short, ago, reason, what, span } from '../../site/js/ar.js';
test('العدد والمعدود', () => {
  const T = { 1: 'نجمة واحدة', 2: 'نجمتين', 3: '3 نجوم', 10: '10 نجوم', 11: '11 نجمة', 99: '99 نجمة', 100: '100 نجمة', 101: '101 نجمة', 102: '102 نجمة', 103: '103 نجوم', 111: '111 نجمة', 200: '200 نجمة', 1002: '1,002 نجمة', 1240: '1,240 نجمة', 6904: '6,904 نجوم', 10000: '10 آلاف نجمة', 12430: '12.4 ألف نجمة', 103000: '103 آلاف نجمة', 1200000: '1.2 مليون نجمة', 9999: '9,999 نجمة' };
  for (const [n, s] of Object.entries(T)) assert.equal(count(+n, 'star'), s);
});
test('المدد', () => {
  const now = Date.parse('2026-12-27T12:00:00Z'), d = (n) => new Date(now - n * 864e5).toISOString();
  assert.equal(ago(d(0), now), 'اليوم'); assert.equal(ago(d(1), now), 'أمس'); assert.equal(ago(d(2), now), 'قبل يومين'); assert.equal(ago(d(5), now), 'قبل 5 أيام'); assert.equal(ago(d(12), now), 'قبل 12 يومًا'); assert.equal(ago(d(400), now), 'قبل سنة'); assert.equal(ago(d(1500), now), 'قبل 4 سنوات');
  assert.equal(span(3 * 36e5), '3 ساعات'); assert.equal(span(864e5 * 3), '3 أيام'); assert.equal(short(999999), '1 مليون');
});
test('الأسباب', () => {
  const at = Date.parse('2026-12-27T12:00:00Z'), r = { c: '2026-12-22' };
  assert.equal(reason(['born', 6904], r, at), 'أُنشئ قبل 5 أيام، وجمع 6,904 نجوم.');
  assert.equal(reason(['spike', 420, 4], r, at), 'كسب 420 نجمة في يوم واحد، نحو 4 أضعاف معدله اليومي.');
  assert.equal(reason(['grow', 24, 5100, 6324], r, at), 'زادت نجومه 24% في أسبوع، من 5,100 إلى 6,324.');
});
test('السطر من كلماتنا', () => { assert.equal(what({ kd: 'cli', k: 'sec', l: 'Rust' }).text, 'أداة سطر أوامر للأمن السيبراني، بلغة \u2068Rust\u2069.'); assert.equal(what({ kd: 'any', k: null, l: '' }).text, 'مشروع.'); });
test('السطور المراجَعة: بصمتها سليمة، تبدأ بالعربية، بلا روابط، وطولها معقول', () => {
  const s = JSON.parse(fs.readFileSync(new URL('../../collector/say.json', import.meta.url))), hand = JSON.parse(fs.readFileSync(new URL('../../collector/hand.json', import.meta.url)));
  for (const [n, [h, t]] of Object.entries(s)) { assert.match(n, /^[\w.-]+\/[\w.-]+$/); assert.match(h, /^[a-z0-9]{3,8}$/, n); assert.match(t, /^[\u0600-\u06ff].{10,170}\.$/, n); assert.doesNotMatch(t, /https?:|www\.|[<>]/, n); assert.ok(!hand.block.includes(n), n); }
});
