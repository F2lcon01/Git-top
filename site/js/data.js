/* جلب القوائم: الأحدث بين نسخة الجهاز والشبكة ونسخة الموقع. ولا يمس الشبكة أكثر مما يلزم. */
const REPO = 'F2lcon01/Git-top';
export const SOURCES = [`https://raw.githubusercontent.com/${REPO}/data/radar.json`, `https://cdn.jsdelivr.net/gh/${REPO}@data/radar.json`];
const SHELF = 'rasid-data', SLOT = '/data/last.json', API = 'https://api.github.com';
const time = (d) => Date.parse(d?.t) || 0;
/** يقبل البيانات إن كانت كاملة الشكل، وإلا null. */
export function check(d) {
  if (!d || d.v !== 1 || !time(d) || !d.repos || !d.lists?.up7?.all?.length || !d.lists?.new?.all) return null;
  for (const L of Object.values(d.lists)) for (const k in L) L[k] = L[k].filter((id) => d.repos[id]);
  for (const id in d.repos) { const r = d.repos[id]; r.id = id; if (!/^[\w.-]+\/[\w.-]+$/.test(r.n || '')) delete d.repos[id]; }
  return d;
}
const late = (ms) => { if (AbortSignal.timeout) return AbortSignal.timeout(ms); const c = new AbortController(); setTimeout(() => c.abort(), ms); return c.signal; };
let saved = 0; // وقت النسخة المحفوظة في الجهاز
async function json(url, ms, opt) { const r = await fetch(url, { signal: late(ms), ...opt }); if (!r.ok) throw new Error(r.status); return r.json(); }
/** نسخة الجهاز المحفوظة، وإن لم توجد فالمرفقة مع الموقع. */
export async function local() {
  try { const c = await caches.open(SHELF), r = await c.match(SLOT), d = r && check(await r.json()); if (d) { saved = time(d); return d; } } catch { /* تخزين ممنوع أو تالف */ }
  return json('data/seed.json', 8000).then(check).catch(() => null);
}
/** الأحدث من الشبكة، أو null إن تعذر. jsDelivr احتياط قد يتأخر 12 ساعة. */
export async function remote(newer = 0) {
  for (const u of SOURCES) try {
    const d = check(await json(u, 9000, { cache: 'no-cache' })); if (!d) continue;
    if (time(d) <= newer) return null;
    if (time(d) > saved) try { const c = await caches.open(SHELF); await c.put(SLOT, new Response(JSON.stringify(d), { headers: { 'content-type': 'application/json' } })); } catch { /* تخزين ممنوع */ }
    return d;
  } catch { /* نجرب التالي */ }
  return null;
}

/** حد GitHub: 60 طلباً في الساعة لكل شبكة. reset: متى يفتح. */
export class Limit extends Error { constructor(reset) { super('limit'); this.reset = reset; } }
async function api(path) {
  const r = await fetch(API + path, { headers: { accept: 'application/vnd.github+json' }, signal: late(12000) });
  if (r.status === 404 || r.status === 451) return null;
  if (r.status === 403 || r.status === 429) throw new Limit((Number(r.headers.get('x-ratelimit-reset')) * 1000) || Date.now() + 3600000);
  if (!r.ok) throw new Error(r.status); return r.json();
}
const cut = (t) => String(t || '').replace(/\s+/g, ' ').trim().slice(0, 350);
/** مشروع واحد من GitHub مباشرة، بشكل بياناتنا نفسه. لما ليس في قوائمنا فقط. */
export async function repo(name) {
  const j = await api(`/repos/${name}`); if (!j) return null;
  let rlx; const rl = await api(`/repos/${j.full_name}/releases/latest`).catch(() => { rlx = 1; return null; }); // rlx: لم نعرف آخر إصدار
  return { id: String(j.id), n: j.full_name, d: cut(j.description), l: j.language || '', lc: j.license?.spdx_id || '', s: j.stargazers_count, f: j.forks_count, i: j.open_issues_count, c: j.created_at.slice(0, 10), p: j.pushed_at.slice(0, 10), tp: (j.topics || []).slice(0, 8), ar: j.archived ? 1 : 0, kd: 'any', k: null, w: [], x: [], days: [], ...(rl && { rl: { t: rl.tag_name, at: rl.published_at.slice(0, 10) } }), at: Date.now(), ...(rlx && { rlx }) };
}
