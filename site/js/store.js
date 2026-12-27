/* ما يُحفظ على الجهاز: المتابعة، والزيارة السابقة، والمظهر. لا شيء منه يخرج من الجهاز. */
const KEY = 'rasid.v1', HOUR = 3600000;
const blank = () => ({ last: 0, base: 0, known: [], cur: [], fol: [], cats: [], theme: 'auto', hello: 0, quiet: 0, limit: 0 });
let mem = null;
const box = () => { try { return globalThis.localStorage; } catch { return null; } }; // قد يمنعه المتصفح
export function load() {
  const ls = box();
  if (mem) return mem;
  try { const o = JSON.parse(ls.getItem(KEY)); mem = { ...blank(), ...(o && typeof o === 'object' ? o : {}) }; } catch { mem = blank(); }
  for (const k of ['known', 'cur', 'fol', 'cats']) if (!Array.isArray(mem[k])) mem[k] = [];
  mem.fol = mem.fol.filter((f) => f && typeof f.n === 'string' && /^[\w.-]+\/[\w.-]+$/.test(f.n));
  return mem;
}
export function save() { try { box().setItem(KEY, JSON.stringify(mem)); return true; } catch { return false; } }
export const reset = () => { mem = null; };
/** بداية زيارة: زيارة جديدة إن غاب ساعة أو أكثر. نقطة المقارنة تثبت طول الزيارة. */
export function begin(now = Date.now()) {
  const m = load(); const first = !m.last, fresh = first || now - m.last > HOUR;
  if (fresh && !first) {
    m.base = m.last; m.known = [...new Set([...m.cur, ...m.known])].slice(0, 4000);
    for (const f of m.fol) { f.b = f.o || f.b; delete f.was; } // آخر ما رآه يصير أساس المقارنة
  }
  m.last = now; save(); return { first, base: m.base };
}
export function beat(now = Date.now()) { const m = load(); m.last = now; save(); }
/** المعروف قبل هذه الزيارة. null في الزيارة الأولى: لا علامات «جديد». */
export const knownSet = () => { const m = load(); return m.base && m.last - m.base < 30 * 24 * HOUR ? new Set(m.known) : null; };
export function sawList(ids) { const m = load(); m.cur = [...new Set([...ids, ...m.cur])].slice(0, 2500); save(); }

export const MAX = 30;
export const isFol = (n) => load().fol.some((f) => f.n.toLowerCase() === n.toLowerCase());
const mark = (r) => ({ s: r.s, t: r.rl && !r.rl.pre ? r.rl.t : '', ar: r.ar ? 1 : 0 });
export function follow(r, now = Date.now()) {
  const m = load(); if (isFol(r.n)) return true; if (m.fol.length >= MAX) return false;
  m.fol.unshift({ n: r.n, id: r.id || '', at: now, b: mark(r), o: mark(r) }); save(); return true;
}
export function unfollow(n) { const m = load(), i = m.fol.findIndex((f) => f.n.toLowerCase() === n.toLowerCase()); if (i < 0) return null; const [f] = m.fol.splice(i, 1); save(); return { f, i }; }
export function restore({ f, i }) { const m = load(); if (!isFol(f.n)) { m.fol.splice(i, 0, f); save(); } }
/** يسجل آخر حال للمشروع المتابَع، ويحفظ نسخته إن لم يكن في قوائمنا. */
export function observe(f, r, keep) { const old = f.o?.t; f.o = mark(r); if (r.rlx) f.o.t = old || ''; f.b ||= f.o; if (r.n !== f.n) { f.was = f.n; f.n = r.n; } if (keep) f.r = r; else delete f.r; }
/** ما تغيّر منذ آخر زيارة: قائمة أنواع مرتبة. */
export function changes(f, r) {
  const b = f.b || {}, out = [];
  if (r.rl && !r.rl.pre && r.rl.t && b.t !== undefined && r.rl.t !== b.t) out.push(['rel', r.rl.t, r.rl.at]);
  if (r.ar && !b.ar) out.push(['arch']); if (f.was) out.push(['name', r.n]);
  const g = r.s - (b.s || r.s); if (g >= 500 || (g >= 20 && g >= (b.s || 0) * 0.1)) out.push(['stars', g]);
  return out;
}
