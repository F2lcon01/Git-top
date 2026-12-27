/* الاتصال بـ GitHub: طلبات REST وبحث وGraphQL، مع تهدئة وإعادة محاولة. لا مكتبات خارجية.
   المفتاح يعطيه GitHub Actions لكل تشغيل وينتهي معه، ولا يكتب في أي ملف. */
const TOKEN = process.env.GH_TOKEN || '';
const API = 'https://api.github.com';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
export const used = { rest: 0, search: 0, graphql: 0, partial: 0 };

async function call(url, opt = {}, tries = 5) {
  for (let i = 0; ; i++) {
    let res;
    try {
      res = await fetch(url, {
        ...opt, signal: AbortSignal.timeout(45000),
        headers: { accept: 'application/vnd.github+json', 'x-github-api-version': '2026-03-10', 'user-agent': 'git-top-radar', ...(TOKEN && { authorization: 'Bearer ' + TOKEN }), ...opt.headers },
      });
    } catch (e) { if (i >= tries) throw e; await sleep(2000 * 2 ** i); continue; }
    if (res.ok || res.status === 404 || res.status === 451 || res.status === 422) return res;
    if (i >= tries) throw new Error(`GitHub ${res.status} ${new URL(url).pathname}`);
    const after = Number(res.headers.get('retry-after')) * 1000;
    const left = res.headers.get('x-ratelimit-remaining');
    const reset = Number(res.headers.get('x-ratelimit-reset')) * 1000 - Date.now() + 1500;
    // حد الدقيقة ننتظره، وحد الساعة لا ننتظره: التشغيل القادم يكمل
    const wait = after || (left === '0' ? reset : 1500 * 2 ** i);
    if (wait > 90000) throw new Error('GitHub: وصلنا حد الساعة');
    await sleep(Math.max(wait, 1000));
  }
}

let lastSearch = 0;
/** بحث واحد. 30 بحثاً في الدقيقة هو الحد، فنترك 2.1 ثانية بين كل بحثين. */
export async function search(q, page = 1, sort = 'stars') {
  for (let i = 0; ; i++) {
    const gap = lastSearch + 2100 - Date.now(); if (gap > 0) await sleep(gap);
    lastSearch = Date.now(); used.search++;
    const u = `${API}/search/repositories?q=${encodeURIComponent(q)}&sort=${sort}&order=desc&per_page=100&page=${page}`;
    const res = await call(u); if (!res.ok) throw new Error('بحث مرفوض: ' + q);
    const j = await res.json();
    if (j.incomplete_results && i < 2) continue; if (j.incomplete_results) used.partial++;
    return { total: j.total_count, items: j.items };
  }
}

export async function rest(path) {
  used.rest++;
  const res = await call(API + path);
  return res.ok ? res.json() : null;
}

/** يرجع البيانات حتى لو تعذر بعضها (مشروع حُذف مثلاً يرجع null). */
export async function graphql(query, variables) {
  used.graphql++;
  for (let i = 0; ; i++) {
    const res = await call(API + '/graphql', { method: 'POST', body: JSON.stringify({ query, variables }), headers: { 'content-type': 'application/json' } });
    const j = await res.json();
    if (j.data) return j.data;
    if (i >= 3) throw new Error('GraphQL: ' + JSON.stringify(j.errors || j).slice(0, 200));
    await sleep(3000 * (i + 1));
  }
}

/** ينفذ العمل على القائمة بعدد محدود من المسارات المتوازية. */
export async function pool(list, n, fn) {
  const out = new Array(list.length); let k = 0;
  await Promise.all(Array.from({ length: Math.min(n, list.length) }, async () => {
    while (k < list.length) { const i = k++; try { out[i] = await fn(list[i], i); } catch (e) { out[i] = undefined; pool.errors = (pool.errors || 0) + 1; if (pool.errors < 4) console.log('تعذر:', e.message); } }
  }));
  return out;
}
