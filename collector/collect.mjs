/* الراصد: يمر على مشاريع GitHub العامة، يقيس من يكسب النجوم، ويكتب قائمة الموقع.
   التشغيل: GH_TOKEN=... node collector/collect.mjs <مجلد البيانات>
   يقرأ state.json.gz إن وُجد (ذاكرته)، ويكتب radar.json (للموقع) وstate.json.gz وtodo.json (نبذات تنتظر العربية).
   المصدر: واجهة GitHub الرسمية فقط. لا يفتح صفحة github.com/trending ولا يحفظ من وضع النجوم. */
import fs from 'node:fs'; import path from 'node:path'; import zlib from 'node:zlib';
import { search, rest, graphql, pool, used } from './github.mjs';
import * as R from './rules.mjs';

const DIR = process.argv[2] || 'data'; fs.mkdirSync(DIR, { recursive: true });
const HERE = path.dirname(new URL(import.meta.url).pathname);
// ملف غير موجود = أول تشغيل. ملف تالف = توقف، حتى لا نمسح الذاكرة
const read = (f) => { const p = path.join(DIR, f); if (!fs.existsSync(p)) return null; const b = fs.readFileSync(p); return JSON.parse(f.endsWith('.gz') ? zlib.gunzipSync(b) : b); };
const hand = JSON.parse(fs.readFileSync(path.join(HERE, 'hand.json'))), said = JSON.parse(fs.readFileSync(path.join(HERE, 'say.json')));
const NOW = Date.now(), DAY = R.DAY, iso = (t) => new Date(t).toISOString().slice(0, 10);
const log = (...a) => console.log(`[${Math.round((Date.now() - NOW) / 1000)}ث]`, ...a);

const S = read('state.json.gz') || {}, OLD = read('radar.json'); S.v = 1;
S.uni ||= {};    // رقم المشروع → [معرّف GraphQL، الاسم، المجال]
S.snaps ||= [];  // لقطات: {t, c: {رقم: نجوم}}
S.hist ||= {};   // رقم المشروع → {day, days}  عدد نجوم كل يوم من GitHub
S.ar ||= {};     // رقم المشروع → {h: بصمة النبذة، t: السطر العربي}
S.seen ||= {};   // رقم المشروع → أول يوم دخل فيه قائمة

/* 1. من نراقب */
const fresh = new Map();
const add = (it) => { if (it.fork || it.archived || it.disabled || it.is_template && it.stargazers_count < 200) return; fresh.set(it.id, it); };
/** يجمع كل نتائج بحث أكبر من 1000 بتقسيمه على عدد النجوم. */
async function sweep(q, lo, hi) {
  const range = hi ? `stars:${lo}..${hi}` : `stars:>=${lo}`;
  const a = await search(`${q} ${range}`); a.items.forEach(add);
  if (a.total > 1000 && (!hi || hi > lo)) {
    // نقطة القسمة: عدد نجوم الأخير في الصفحة العاشرة لا نعرفه، فنضاعف الحد الأدنى تدريجياً
    const mid = hi ? Math.floor(lo + (hi - lo) / 2) : lo * 2;
    await sweep(q, lo, mid); await sweep(q, mid + 1, hi); return;
  }
  for (let p = 2; p <= Math.ceil(Math.min(a.total, 1000) / 100); p++) (await search(`${q} ${range}`, p)).items.forEach(add);
}
for (let d = 0; d < R.LIMITS.newDays; d++) await sweep(`archived:false created:${iso(NOW - d * DAY)}`, 100);
log('الجديدة خلال 30 يوماً', fresh.size);
for (const t of ['security', 'cybersecurity', 'pentesting', 'osint', 'malware-analysis', 'reverse-engineering'])
  (await search(`archived:false topic:${t} stars:>=30 created:>=${iso(NOW - 90 * DAY)}`)).items.forEach(add);
const full = !S.uniAt || NOW - S.uniAt > 20 * 3600000;
if (full) {
  const pushed = `archived:false pushed:>=${iso(NOW - 21 * DAY)}`;
  await sweep(`${pushed} created:${iso(NOW - 365 * DAY)}..${iso(NOW - 30 * DAY)}`, 300);
  log('عمرها أقل من سنة', fresh.size);
  await sweep(`${pushed} created:<${iso(NOW - 365 * DAY)}`, 1500);
  // بحث ناقص لا يمسح ما نراقبه: نضيف إليه ونعيد المحاولة في التشغيل القادم
  const had = Object.keys(S.uni).length;
  if (used.partial > 3 || fresh.size < had * 0.75) console.log('بحث ناقص', used.partial, fresh.size, 'من', had); else { S.uni = {}; S.uniAt = NOW; }
}
const big = new Map(S.big || []);
for (const it of fresh.values()) {
  const r = { n: it.full_name, d: it.description, tp: it.topics || [] };
  S.uni[it.id] = [it.node_id, it.full_name, R.category(r)];
  if (it.stargazers_count >= 5000) big.set(it.name.toLowerCase(), it.owner.login.toLowerCase());
}
S.big = [...big]; log('نراقب', Object.keys(S.uni).length, 'مشروعاً', JSON.stringify(used));

/* 2. لقطة النجوم */
const ids = Object.keys(S.uni); const chunks = []; for (let i = 0; i < ids.length; i += 100) chunks.push(ids.slice(i, i + 100));
const now = {};
await pool(chunks, 5, async (c) => {
  const j = await graphql('query($i:[ID!]!){nodes(ids:$i){... on Repository{databaseId stargazerCount}}}', { i: c.map((k) => S.uni[k][0]) });
  for (const n of j.nodes) if (n?.databaseId) now[n.databaseId] = n.stargazerCount;
});
for (const it of fresh.values()) now[it.id] ??= it.stargazers_count;
log('لقطة', Object.keys(now).length);
if (Object.keys(now).length < ids.length * 0.8) throw new Error('اللقطة ناقصة، نبقي القائمة السابقة');

/* 3. المرشحون: الأكثر كسباً منذ لقطة أمس ومنذ أقدم لقطة، والجديدة الأكثر نجوماً */
const near = (ms) => S.snaps.filter((s) => NOW - s.t >= ms * 0.75).sort((a, b) => Math.abs(NOW - a.t - ms) - Math.abs(NOW - b.t - ms))[0] || S.snaps[0];
const cand = new Set(); const byGain = (snap, n, per) => {
  if (!snap) return; const L = ids.filter((k) => snap.c[k] && now[k] > snap.c[k]).map((k) => [k, (now[k] - snap.c[k]) / Math.sqrt(now[k] + 1000), S.uni[k][2]]).sort((a, b) => b[1] - a[1]);
  L.slice(0, n).forEach((x) => cand.add(x[0])); for (const c of R.CATS) L.filter((x) => x[2] === c.id).slice(0, per).forEach((x) => cand.add(x[0]));
};
byGain(near(DAY), 300, 35); byGain(near(7 * DAY), 300, 35);
const newest = [...fresh.values()].map((it) => ({ it, r: { n: it.full_name, d: it.description, l: it.language, tp: it.topics || [], s: it.stargazers_count, f: it.forks_count, c: it.created_at } }));
let hidden = {}; const ok = newest.filter(({ it, r }) => { const age = (NOW - Date.parse(it.created_at)) / DAY; if (age > 90) return false; const g = hand.allow.includes(r.n) ? null : R.gate(r, NOW, big); if (g && age < 30) hidden[g] = (hidden[g] || 0) + 1; return !g; });
const young = ok.filter(({ it }) => NOW - Date.parse(it.created_at) < 30 * DAY).sort((a, b) => R.scoreNew(b.r, NOW) - R.scoreNew(a.r, NOW));
young.slice(0, 220).forEach(({ it }) => cand.add(String(it.id)));
for (const c of R.CATS) young.filter(({ r }) => R.category(r) === c.id).slice(0, 30).forEach(({ it }) => cand.add(String(it.id)));
ok.filter(({ r }) => R.category(r) === 'sec').forEach(({ it }) => cand.add(String(it.id)));
if (S.snaps.length < 2) // أول تشغيل: لا لقطة سابقة، فنبدأ بأسرع المشاريع نسبة لعمرها
  newest.filter(({ it }) => NOW - Date.parse(it.created_at) > 30 * DAY).sort((a, b) => R.scoreNew(b.r, NOW) - R.scoreNew(a.r, NOW)).slice(0, 700).forEach(({ it }) => cand.add(String(it.id)));
(S.listed || []).forEach((k) => S.uni[k] && cand.add(k));
log('مرشحون', cand.size, 'محجوب', JSON.stringify(hidden));

/* 4. تفاصيل المرشحين */
const Q = `query($i:[ID!]!){nodes(ids:$i){... on Repository{databaseId nameWithOwner description stargazerCount forkCount isArchived isFork createdAt pushedAt
 primaryLanguage{name} licenseInfo{spdxId} repositoryTopics(first:12){nodes{topic{name}}} issues(states:OPEN){totalCount} pullRequests(states:OPEN){totalCount}
 latestRelease{tagName publishedAt isPrerelease} owner{login ... on User{createdAt} ... on Organization{createdAt}}}}}`;
const cl = [...cand].filter((k) => S.uni[k]).slice(0, 1600), dc = []; for (let i = 0; i < cl.length; i += 40) dc.push(cl.slice(i, i + 40));
const all = [];
await pool(dc, 4, async (c) => { const j = await graphql(Q, { i: c.map((k) => S.uni[k][0]) }); for (const x of j.nodes) if (x?.databaseId) all.push({
  id: String(x.databaseId), n: x.nameWithOwner, d: (x.description || '').replace(/\s+/g, ' ').trim().slice(0, 350), s: x.stargazerCount, f: x.forkCount, i: x.issues.totalCount + x.pullRequests.totalCount,
  ar: x.isArchived, fk: x.isFork, c: x.createdAt, p: x.pushedAt, l: x.primaryLanguage?.name || '', lc: x.licenseInfo?.spdxId || '', tp: x.repositoryTopics.nodes.map((t) => t.topic.name),
  rl: x.latestRelease && { t: x.latestRelease.tagName, at: x.latestRelease.publishedAt, pre: x.latestRelease.isPrerelease }, oc: x.owner.createdAt }); });
const gated = {}; const good = all.filter((r) => { const g = hand.block.includes(r.n) ? 'hand' : hand.allow.includes(r.n) ? null : R.gate(r, NOW, big); if (g) gated[g] = [...(gated[g] || []), r.n]; return !g; });
for (const r of good) r.k = R.category(r);
log('بعد البوابة', good.length, 'من', all.length);

/* 5. نجوم كل يوم من GitHub (رقم رسمي)، مرة في اليوم لكل مشروع */
const yday = Math.floor(NOW / DAY) - 1; // آخر يوم مكتمل
await pool(good, 6, async (r) => {
  let h = S.hist[r.id];
  const settled = NOW - (yday + 1) * DAY > 6 * 3600000; // بعد 6 ساعات من نهاية اليوم يستقر رقمه
  if (!h || h.day !== yday || (h.early && settled) || h.s === undefined) {
    const j = await rest(`/repos/${r.n}/stargazers/history?per_page=12`).catch((e) => { pool.errors = (pool.errors || 0) + 1; if (pool.errors < 4) console.log('تعذر:', e.message); return null; });
    if (!Array.isArray(j)) { if (h && h.day >= yday - 2) use(r, h); return; } // نكمل بآخر تاريخ محفوظ
    const m = new Map(); for (const wk of j) wk.days.forEach((v, i) => m.set(Math.round(wk.week / 86400) + i, v));
    const born = Math.floor(Date.parse(r.c) / DAY), from = Math.max(born, yday - 83), days = []; for (let d = from; d <= yday; d++) days.push(m.get(d) || 0);
    // قد يتأخر رقم آخر يوم: نقبله صفراً فقط إن كان المشروع هادئاً أصلاً
    const late = days.length > 3 && days.at(-1) === 0 && days.at(-2) > 20;
    const today = (m.get(yday + 1) || 0) + (late ? days.at(-1) : 0);
    h = S.hist[r.id] = { day: late ? yday - 1 : yday, days: late ? days.slice(0, -1) : days, s: r.s - today, ...(!settled && { early: 1 }) };
  }
  use(r, h);
});
// s0: نجومه في نهاية آخر يوم مكتمل، فلا تختلط نجوم اليوم الناقص بجمل الأسبوع
function use(r, h) { r.days = h.days; r.day = h.day; r.s0 = h.s ?? r.s; r.g1 = h.days.at(-1) || 0; r.g7 = h.days.slice(-7).reduce((a, b) => a + b, 0); }
log('تاريخ النجوم', good.filter((r) => r.days).length, JSON.stringify(used), 'أخطاء', pool.errors || 0);

/* 6. القوائم */
const ready = good.filter((r) => r.days); const age = (r) => (NOW - Date.parse(r.c)) / DAY; const L = R.LIMITS;
const sec = (r) => r.k === 'sec' && r.s >= L.security.stars && r.f >= L.security.forks;
const up = ready.filter((r) => age(r) >= L.newDays);
const up7 = up.filter((r) => r.g7 >= L.upWeek || (sec(r) && r.g7 >= 15)).sort((a, b) => R.scoreUp(b.g7, b) - R.scoreUp(a.g7, a));
const up1 = up.filter((r) => r.g1 >= L.upDay || (sec(r) && r.g1 >= 5)).sort((a, b) => R.scoreUp(b.g1, b) - R.scoreUp(a.g1, a));
const born = ready.filter((r) => age(r) < L.newDays && (r.s >= L.newStars || sec(r))).sort((a, b) => R.scoreNew(b, NOW) - R.scoreNew(a, NOW));
for (const c of R.CATS) { const x = ready.filter((r) => r.k === c.id).sort((a, b) => b.g7 - a.g7); if (x.length >= 5 && x[0].g7 > x[1].g7) x[0].first = true; }
const lists = {}; const put = (key, src) => {
  lists[key] = { all: R.pick(src.filter((r) => r.s >= 100 || r.k !== 'sec'), L.list, { perCat: L.perCat }).map((r) => r.id) };
  for (const c of R.CATS) lists[key][c.id] = R.pick(src.filter((r) => r.k === c.id), L.catList).map((r) => r.id);
};
put('up7', up7); put('up1', up1); put('new', born);
const shown = new Set(Object.values(lists).flatMap((x) => Object.values(x).flat()));

/* 7. الكتابة */
const hash = (s) => { let h = 5381; for (const c of s) h = (h * 33 ^ c.codePointAt(0)) >>> 0; return h.toString(36); };
const repos = {}, todo = [];
for (const r of ready) if (shown.has(r.id)) {
  S.seen[r.id] ||= iso(NOW); const a = S.ar[r.id], h = hash(r.n + r.d);
  const mine = said[r.n]?.[0] === h && said[r.n][1]; // سطر مراجَع، يسقط إذا تغيرت النبذة
  if (r.d && !mine && a?.h !== h) todo.push({ id: r.id, h, n: r.n, d: r.d, tp: r.tp, l: r.l });
  repos[r.id] = { n: r.n, d: r.d, ...(mine ? { a: mine } : a?.h === h && a.t && { a: a.t }), k: r.k, kd: R.kind(r), l: r.l, lc: r.lc, s: r.s, f: r.f, i: r.i, c: r.c.slice(0, 10), p: r.p.slice(0, 10), tp: r.tp.slice(0, 8), g1: r.g1, g7: r.g7, days: r.days.slice(-30), ...(r.day !== yday && { e: iso(r.day * DAY) }), ...(r.rl && { rl: { t: r.rl.t, at: r.rl.at.slice(0, 10), ...(r.rl.pre && { pre: 1 }) } }), w: R.reasons(r, NOW), x: R.cautions(r, NOW), in: S.seen[r.id] };
}
for (const k of Object.keys(repos)) if (!repos[k].w.length) { delete repos[k]; for (const x of Object.values(lists)) for (const c in x) x[c] = x[c].filter((y) => y !== k); }
for (const k of ['up7', 'new']) { const was = OLD?.lists?.[k]?.all?.length || 20; if (lists[k].all.length < was * 0.6) throw new Error(`قائمة ${k} قصيرة على غير العادة (${lists[k].all.length})، نبقي السابقة`); }
const out = { v: 1, t: new Date(NOW).toISOString(), day: iso(yday * DAY), watching: ids.length, hidden: Object.values(hidden).reduce((a, b) => a + b, 0), lists, repos };
fs.writeFileSync(path.join(DIR, 'radar.json'), JSON.stringify(out));
const top = [...lists.up7.all.slice(0, 25), ...lists.new.all.slice(0, 25), ...lists.up1.all.slice(0, 25)]; todo.sort((a, b) => (top.includes(b.id) - top.includes(a.id)));
fs.writeFileSync(path.join(DIR, 'todo.json'), JSON.stringify(todo));
fs.writeFileSync(path.join(DIR, 'gate.json'), JSON.stringify({ t: out.t, new30: hidden, candidates: gated }, null, 1));

/* 8. الذاكرة: لقطة كل تشغيل ليوم ونصف، ثم لقطة لكل يوم حتى 8 أيام */
S.snaps.push({ t: NOW, c: now }); const keep = [], days = new Set();
for (const s of S.snaps.sort((a, b) => b.t - a.t)) { const a = NOW - s.t, d = Math.floor(s.t / DAY); if (a < 1.5 * DAY || (a < 8.5 * DAY && !days.has(d))) { keep.push(s); days.add(d); } }
S.snaps = keep.reverse().slice(-20); S.listed = [...shown];
for (const k of Object.keys(S.hist)) if (S.hist[k].day < yday - 3) delete S.hist[k];
for (const k of Object.keys(S.ar)) if (!shown.has(k) && !cand.has(k)) delete S.ar[k];
for (const k of Object.keys(S.seen)) if (!shown.has(k) && !S.uni[k]) delete S.seen[k];
fs.writeFileSync(path.join(DIR, 'state.json.gz'), zlib.gzipSync(JSON.stringify(S), { level: 9 }));
log('تم:', Object.keys(repos).length, 'مشروعاً في القوائم،', todo.length, 'تنتظر العربية،', JSON.stringify(used));
