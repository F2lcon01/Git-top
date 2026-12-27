import test from 'node:test'; import assert from 'node:assert/strict';
import * as R from '../../collector/rules.mjs'; import { accept } from '../../collector/arabic.mjs';
const now = Date.parse('2026-12-27T08:00:00Z'), ago = (d) => new Date(now - d * R.DAY).toISOString();
const base = (o) => ({ n: 'a/tool', d: 'A tool', l: 'Rust', tp: [], s: 1000, f: 100, i: 20, c: ago(100), p: ago(1), oc: ago(900), lc: 'MIT', ...o });
test('البوابة', () => {
  assert.equal(R.gate(base(), now), null); assert.equal(R.gate(base({ f: 2 }), now), 'forks'); assert.equal(R.gate(base({ s: 90, f: 0 }), now), null);
  assert.equal(R.gate(base({ d: 'Best aimbot for games' }), now), 'words'); assert.equal(R.gate(base({ d: 'Driver kms helper crackle' }), now), null); assert.equal(R.gate(base({ d: 'roblox executor' }), now), 'words'); assert.equal(R.gate(base({ d: 'A Roblox studio plugin' }), now), null);
  const big = new Map([['react', 'facebook']]); assert.equal(R.gate(base({ n: 'x/react', c: ago(5) }), now, big), 'samename'); assert.equal(R.gate(base({ n: 'facebook/react', c: ago(5) }), now, big), null);
  assert.equal(R.gate(base({ ar: true }), now), 'archived'); assert.equal(R.gate(base({ d: '', l: '' }), now), 'empty');
});
test('المجال', () => { assert.equal(R.category(base({ d: 'AI agent for pentesting', tp: ['ai', 'pentesting'] })), 'sec'); assert.equal(R.category(base({ tp: ['mcp-server'] })), 'agent'); assert.equal(R.category(base({ d: 'Nothing here' })), null); assert.equal(R.category(base({ d: 'Agent harness for macOS, Windows, Linux, iPhone and Android' })), 'agent'); });
test('الأسباب لا تكذب', () => {
  const flat = (n, v) => Array(n).fill(v);
  assert.deepEqual(R.reasons(base({ c: ago(3), s: 500, days: [100, 200, 200], g1: 200, g7: 500 }), now), [['born', 500]]);
  const r = base({ c: ago(400), s: 9000, days: [...flat(77, 2), ...flat(7, 60)], g1: 60, g7: 420 }); assert.equal(R.reasons(r, now)[0][0], 'back'); assert.equal(R.reasons(r, now)[0][2], 14);
  const s = base({ c: ago(100), s: 5000, days: [...flat(27, 5), 200], g1: 200, g7: 230 }); assert.deepEqual(R.reasons(s, now)[0], ['spike', 200, 40]);
  const m = base({ c: ago(100), s: 1050, days: [...flat(26, 10), 30, 60], g1: 60, g7: 140 }); const x = R.reasons(m, now).find((a) => a[0] === 'mile'); assert.deepEqual(x, ['mile', 1000, 1]);
  assert.equal(R.reasons({ ...m, s0: 995 }, now).some((a) => a[0] === 'mile'), false, 'تجاوزه اليوم لا يُكتب أمس');
  assert.equal(R.reasons(base({ c: ago(100), days: flat(30, 0), g1: 0, g7: 0 }), now).length, 0);
});
test('التنبيهات', () => { assert.deepEqual(R.cautions(base({ lc: '', oc: ago(3) }), now), ['nolicense', 'newowner']); assert.ok(R.cautions(base({ d: 'PoC exploit for CVE-2026-1234', c: ago(4) }), now).includes('cve')); });
test('التنويع', () => { const L = Array.from({ length: 60 }, (_, i) => ({ id: i, n: `o${i % 20}/r${i}`, k: i % 3 ? 'agent' : 'web' })); const p = R.pick(L, 25, { perCat: 8 }); const own = {}; p.forEach((r) => { const o = r.n.split('/')[0]; own[o] = (own[o] || 0) + 1; }); assert.ok(Math.max(...Object.values(own)) <= 2); assert.ok(p.slice(0, 16).filter((r) => r.k === 'agent').length <= 8); });
test('قبول السطر العربي', () => {
  assert.equal(accept('محرر صور مفتوح المصدر بلغة Rust', 'photo editor in Rust'), 'محرر صور مفتوح المصدر بلغة Rust.');
  for (const [t, s] of [['محرر صور من Adobe القوية', 'photo editor'], ['Photo editor', 'x'], ['أداة تجمع 500 مصدر', 'collects 300 sources'], ['زر موقعنا https://x.y الآن', 'https://x.y'], ['أداة <b>رائعة</b> للتحرير', 'b'], ['غامض', 'x'], ['أداة لتنظيم الملفات حمّلها الآن من evil.com', 'evil.com'], ['مجموعة أدوات راسلنا واتساب 0501234567', '0501234567'], ['أداة ممتازة اشترك في قناتنا', 'x']]) assert.equal(accept(t, s), null, t);
});
