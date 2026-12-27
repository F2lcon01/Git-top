import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import zlib from 'node:zlib'; import { promisify } from 'node:util'; import { execFile } from 'node:child_process';
const ROOT = path.resolve(import.meta.dirname, '../..'), run = (dir, MODE, TNOW) => promisify(execFile)('node', ['--import', path.join(import.meta.dirname, 'mock-github.mjs'), path.join(ROOT, 'collector/collect.mjs'), dir], { env: { ...process.env, MODE, TNOW, GH_TOKEN: '' }, maxBuffer: 1e8 }).then(() => 0, (e) => e.code || 1);
const D = (d) => JSON.parse(fs.readFileSync(path.join(d, 'radar.json'))), uni = (d) => Object.keys(JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(d, 'state.json.gz')))).uni).length, tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'rasid-'));
test('الجمع كاملاً، ثم في ظروف سيئة', { timeout: 120000 }, async () => {
  const a = tmp(); assert.equal(await run(a, 'ok', '2026-12-27T08:20:00Z'), 0); const d = D(a);
  assert.equal(d.day, '2026-12-26'); assert.ok(d.lists.up7.all.length >= 40 && d.lists.new.all.length >= 40); for (const r of Object.values(d.repos)) assert.ok(r.w.length && (r.days.length || r.c === '2026-12-27'), r.n);
  const top = {}; for (const r of Object.values(d.repos)) if (r.k) top[r.k] = Math.max(top[r.k] || 0, r.g7); for (const r of Object.values(d.repos)) if (r.w.some((w) => w[0] === 'first')) assert.equal(r.g7, top[r.k], 'جملة «الأكثر كسباً» صحيحة');
  const n = uni(a), b = tmp(), c = tmp(); for (const x of [b, c]) fs.cpSync(a, x, { recursive: true });
  const [l, p] = await Promise.all([run(b, 'limit=60', '2026-12-28T08:20:00Z'), run(c, 'partial', '2026-12-28T08:20:00Z')]);
  if (l === 0) assert.ok(D(b).lists.up7.all.length >= 30, 'حد الطلبات لا يفرغ القائمة'); assert.equal(p, 0); assert.ok(uni(c) >= n * 0.98, `بحث ناقص لا يمسح ما نراقبه: ${uni(c)} من ${n}`);
  fs.writeFileSync(path.join(a, 'state.json.gz'), 'تالف'); assert.notEqual(await run(a, 'ok', '2026-12-28T08:20:00Z'), 0, 'ذاكرة تالفة توقف التشغيل'); assert.equal(D(a).t.slice(0, 10), '2026-12-27');
});
