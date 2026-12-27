import test from 'node:test'; import assert from 'node:assert/strict';
const box = {}; globalThis.localStorage = { getItem: (k) => box[k] ?? null, setItem: (k, v) => { box[k] = v; } };
const S = await import('../../site/js/store.js'); const { check } = await import('../../site/js/data.js'); const V = await import('../../site/js/view.js');
const H = 36e5, T = Date.parse('2026-12-01T10:00:00Z'), r = (o) => ({ id: '1', n: 'a/b', s: 1000, rl: { t: 'v1', at: '2026-11-01' }, ...o });
test('الزيارة والمتابعة', () => {
  assert.equal(S.begin(T).first, true); assert.equal(S.knownSet(), null); S.sawList(['1', '2']); assert.ok(S.follow(r(), T)); S.beat(T + 600e3);
  S.reset(); assert.equal(S.begin(T + 1200e3).base, 0, 'أقل من ساعة: الزيارة نفسها'); assert.equal(S.knownSet(), null); S.beat(T + 1300e3);
  S.reset(); const v = S.begin(T + 48 * H); assert.equal(v.base, T + 1300e3); assert.deepEqual([...S.knownSet()], ['1', '2']);
  const f = S.load().fol[0]; S.observe(f, r({ s: 1150, rl: { t: 'v2', at: '2026-12-02' } })); assert.deepEqual(S.changes(f, r({ s: 1150, rl: { t: 'v2', at: '2026-12-02' } })), [['rel', 'v2', '2026-12-02'], ['stars', 150]]);
  S.save(); S.beat(T + 48 * H + 60e3); S.reset(); S.begin(T + 96 * H); assert.deepEqual(S.changes(S.load().fol[0], r({ s: 1150, rl: { t: 'v2', at: '2026-12-02' } })), [], 'ما رآه لا يعود جديداً');
  const u = S.unfollow('A/B'); assert.equal(S.isFol('a/b'), false); S.restore(u); assert.equal(S.isFol('a/b'), true);
  for (let i = 0; i < 40; i++) S.follow(r({ n: 'x/' + i }), T); assert.equal(S.load().fol.length, 30);
});
test('غياب طويل وتخزين ممنوع', () => {
  delete box['rasid.v1']; S.reset(); S.begin(T); S.sawList(['1']); S.reset(); S.begin(T + 40 * 24 * H); assert.equal(S.knownSet(), null, 'بعد شهر لا علامات');
  const g = Object.getOwnPropertyDescriptor(globalThis, 'localStorage'); Object.defineProperty(globalThis, 'localStorage', { configurable: true, get() { throw new Error('ممنوع'); } }); S.reset(); assert.equal(S.begin(T).first, true); assert.equal(S.save(), false); Object.defineProperty(globalThis, 'localStorage', g); S.reset();
  const f = { n: 'a/b', o: { s: 5, t: 'v1' }, b: { s: 5, t: 'v1' } }; S.observe(f, r({ s: 5, rl: undefined, rlx: 1 })); assert.equal(f.o.t, 'v1', 'تعذر معرفة الإصدار لا يمسح القديم');
});
test('محفوظ تالف لا يكسر الموقع', () => { box['rasid.v1'] = '{"fol":[1,{"n":"<b>/x"},{"n":"ok/ok"}],"cats":5}'; S.reset(); assert.equal(S.load().fol.length, 1); assert.deepEqual(S.load().cats, []); box['rasid.v1'] = 'xx'; S.reset(); assert.equal(S.load().last, 0); });
test('بيانات ناقصة تُرفض', () => { assert.equal(check(null), null); assert.equal(check({ v: 1, t: 'x' }), null); const d = check({ v: 1, t: '2026-12-01', repos: { 1: { n: 'a/b' }, 2: { n: '"><img/x' } }, lists: { up7: { all: ['1', '9'] }, new: { all: [] } } }); assert.deepEqual(d.lists.up7.all, ['1']); assert.equal(d.repos[2], undefined); });
test('النص الغريب يُعرض نصاً', () => { const h = V.card(r({ d: '<img src=x onerror=alert(1)>', a: 'أداة <script>x</script> "y"', l: '<b>', tp: [], w: [['week', 5]], x: [], c: '2026-01-01', g7: 5 }), { mode: 'up7', at: T, isFol: () => false }); assert.ok(!/<(img|script|b>)/.test(h.replace(/<b><bdi/g, ''))); assert.equal(V.mix('محرر بلغة Rust.'), 'محرر بلغة <bdi dir="ltr">Rust</bdi>.'); });
