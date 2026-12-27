/* راصد: العناوين والحالة والأحداث. الرسم في view.js، والبيانات في data.js، والمحفوظ في store.js. */
import * as V from './view.js'; import * as A from './ar.js'; import * as S from './store.js'; import * as D from './data.js';
import { draw, forget } from './pic.js'; import { SITES } from './sites.js'; import { aboutPage } from './about.js'; import { setup as setupInstall, openInstall } from './install.js';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], B = document.body;
const wide = matchMedia('(min-width:1100px)'), calm = matchMedia('(prefers-reduced-motion:reduce)');
const PAGES = ['up', 'new', 'follow', 'sites', 'about'];
let visit, known; const arrive = () => { visit = { ...S.begin(), now: Date.now() }; known = S.knownSet(); }; arrive();
const st = { sec: 'up', mode: 'up7', cat: 'all', only: false, q: '', cur: null, open: false, more: false, data: null, next: null, off: false, y: 0 };
const at = () => Date.parse(st.data.t);

/* ---------- القوائم ---------- */
const key = () => st.sec === 'new' ? 'new' : st.mode;
const full = () => (st.data.lists[key()]?.[st.cat] || []).map((id) => st.data.repos[id]);
const isNew = (r) => !!known && !known.has(r.id) && stale() < 48;
const stale = () => (Date.now() - at()) / 3600000;
const shown = () => { let l = full(); if (st.only) l = l.filter(isNew); return st.more ? l : l.slice(0, 25); };
const gain7 = (r) => r.g7, gain1 = (r) => r.g1; const gain = () => st.sec !== 'new' && st.mode === 'up1' ? gain1 : gain7;
const ctx = (o) => ({ mode: key(), at: at(), end: st.data.day, now: Date.now(), isFol: S.isFol, isNew, cur: wide.matches ? st.cur : null, ...o });
const byName = (n) => { n = n.toLowerCase(); return Object.values(st.data.repos).find((r) => r.n.toLowerCase() === n) || S.load().fol.find((f) => f.r && f.n.toLowerCase() === n)?.r || extra.get(n); };
const extra = new Map(); // مشاريع فُتحت من رابط وليست في قوائمنا

/* ---------- الصفحات ---------- */
function status() {
  const h = stale(), t = A.span(Date.now() - at()), box = $('#state'); let m = '';
  if (h >= 48) m = `توقف التحديث منذ ${t}. القائمة قديمة، وروابط المشاريع تعمل.`; else if (!navigator.onLine) m = `أنت غير متصل. هذه آخر نسخة محفوظة، من قبل ${t}.`;
  else if (h >= 12) m = `تأخر التحديث. هذه القائمة من قبل ${t}.`;
  box.hidden = !m; box.textContent = m; $('#fresh').textContent = `نراقب ${A.short(st.data.watching)} مشروع. آخر تحديث: قبل ${t}.`; $('#foot-t').textContent = `آخر تحديث: قبل ${t}.`;
}
function listPage() {
  const all = full(), v = shown(), c = ctx(), n = known ? all.filter(isNew).length : 0; let h = '';
  if (visit.first && !S.load().hello) h += V.hello();
  h += V.visit({ ...visit, now: visit.now }, n, folNews(), st.only);
  if (st.cat !== 'all') { const on = S.load().cats.includes(st.cat); h += `<div class="catbar"><h2>${A.cats[st.cat]}</h2><button type="button" class="btn" id="folcat" aria-pressed="${on}">${on ? V.ic('check') + 'تتابع هذا المجال' : 'تابع هذا المجال'}</button></div>`; if (st.cat === 'sec') h += '<p class="small lead">استخدم أدوات الفحص على أنظمة تملكها أو لديك إذن بفحصها.</p>'; }
  if (!v.length) return h + (st.only ? V.empty('لا مشاريع جديدة عليك هنا.', '<button type="button" class="btn solid" id="only" aria-pressed="true">اعرض الكل</button>') : V.empty(`لا مشاريع في ${A.cats[st.cat] || 'القائمة'} ضمن هذه الفترة.`, st.mode === 'up1' && st.sec === 'up' ? '<button type="button" class="btn solid" data-t="up7">جرّب آخر أسبوع</button>' : '<button type="button" class="btn solid" data-cat="all">اعرض كل المجالات</button>'));
  if (st.sec === 'new') { const w = v.filter((r) => A.daysSince(r.c, at()) < 7), m = v.filter((r) => !w.includes(r)); if (w.length) h += `<h2 class="group">هذا الأسبوع</h2>${V.grid(w, c)}`; if (m.length) h += `<h2 class="group">هذا الشهر</h2>${V.grid(m, c)}`; }
  else h += `<p class="small lead">الترتيب: النجوم الجديدة مقارنة بحجم المشروع.</p>${V.grid(v, c)}`;
  const left = (st.only ? all.filter(isNew) : all).length - v.length;
  return h + (left > 0 ? '<p class="more"><button type="button" class="btn solid" id="more">عرض المزيد</button></p>' : '<p class="end">انتهت القائمة. نحدّثها كل بضع ساعات.</p>');
}
const folRepo = (f) => { const i = f.id && st.data.repos[f.id]; return i || byName(f.n); };
const folNews = () => S.load().fol.filter((f) => { const r = folRepo(f); return r && S.changes(f, r).some((x) => x[0] === 'rel'); }).length;
let folMsg = '';
function followPage() {
  const m = S.load(), chg = [], same = [], wait = [], rank = { rel: 0, arch: 1, name: 2, stars: 3 };
  for (const f of m.fol) { const r = folRepo(f); if (!r) { wait.push(f); continue; } const c = S.changes(f, r); (c.length ? chg : same).push([r, c]); }
  chg.sort((a, b) => rank[a[1][0][0]] - rank[b[1][0][0]]);
  let h = `<form class="add" id="add"><input id="url" inputmode="url" enterkeyhint="go" autocomplete="off" aria-label="رابط المشروع" placeholder="ألصق رابط المشروع من GitHub"><button class="btn solid">أضفه</button></form><p class="msg" id="msg" role="alert"${folMsg ? '' : ' hidden'}>${folMsg}</p>`;
  if (!m.fol.length && !m.cats.length) return h + V.empty('لا تتابع شيئًا بعد. اضغط «متابعة» عند أي مشروع، أو ألصق رابطه هنا.', '<a class="btn solid" href="#up">تصفّح الصاعد</a>');
  if (chg.length) h += `<h2 class="group">ما تغيّر منذ زيارتك</h2><div class="grid">${chg.map(([r, c]) => V.card(r, ctx({ mode: 'up7', chg: c.map((x) => V.changeText(x, Date.now())) }))).join('')}</div>`;
  for (const c of m.cats) if (A.cats[c]) {
    const ids = [...new Set([...st.data.lists.new[c], ...st.data.lists.up7[c]])], l = ids.map((i) => st.data.repos[i]), nw = known ? l.filter(isNew) : [];
    h += `<div class="catbar"><h2>${A.cats[c]}</h2><button type="button" class="btn" data-opencat="${c}">افتح المجال</button></div>` + (nw.length ? V.grid(nw.slice(0, 4), ctx({ mode: 'up7' })) : `<p class="small lead">${known ? 'لا جديد في هذا المجال منذ زيارتك.' : 'سنعرض هنا جديد هذا المجال في زيارتك القادمة.'}</p>`);
  }
  if (same.length || wait.length) h += `<details class="same"${chg.length ? '' : ' open'}><summary>بلا تغيير: ${same.length + wait.length}</summary><ul>${same.map(([r]) => `<li><a href="${V.esc(V.link(r))}">${V.ltr(V.parts(r)[1])}<small>${A.count(r.s, 'star')}</small></a>${V.folBtn(r, true)}</li>`).join('')}${wait.map((f) => `<li><a href="${V.esc(V.link(f))}">${V.ltr(V.parts(f)[1])}<small>لم نتمكن من جلب حاله الآن</small></a>${V.folBtn(f, true)}</li>`).join('')}</ul></details>`;
  return h + `<p class="small lead">متابعتك محفوظة في هذا الجهاز فقط، ولا نرسل تنبيهات. افتح الموقع لترى ما تغيّر.</p>${m.fol.length ? '<p><button type="button" class="btn" id="carry">انقل متابعتك إلى جهاز آخر</button></p>' : ''}`;
}
function searchPage() {
  const q = st.q.toLowerCase().replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه'), n = (t) => String(t || '').toLowerCase().replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/[\u064b-\u0652]/g, '');
  const v = Object.values(st.data.repos).map((r) => { const nm = n(r.n), rest = n([r.d, A.what(r).text, r.l, (r.tp || []).join(' '), A.cats[r.k]].join(' ')); return [r, nm.split('/')[1]?.startsWith(q) ? 3 : nm.includes(q) ? 2 : rest.includes(q) ? 1 : 0]; }).filter((x) => x[1]).sort((a, b) => b[1] - a[1] || b[0].g7 - a[0].g7).map((x) => x[0]);
  const gh = `<a class="btn" target="_blank" rel="noopener" href="https://github.com/search?type=repositories&amp;q=${V.esc(encodeURIComponent(st.q))}">ابحث في GitHub كله</a>`;
  return `<div class="catbar"><h2>نتائج «<bdi>${V.esc(st.q)}</bdi>»: ${v.length}</h2>${gh}</div>` + (v.length ? V.grid(v.slice(0, 40), ctx({ mode: 'up7' })) : V.empty(`لا نتائج لـ «<bdi>${V.esc(st.q)}</bdi>» في قوائمنا.`));
}
const TITLE = { follow: ['متابعتي', 'المشاريع والمجالات التي اخترتها، وما تغيّر فيها منذ آخر زيارة.'], sites: ['مواقع مفيدة', 'مواقع أخرى تساعدك على اكتشاف المشاريع ومتابعتها.'], about: ['عن راصد', 'كيف نختار المشاريع، وما الذي نحفظه، وتطبيقاتنا الأخرى.'] };

/* ---------- العرض ---------- */
const play = (el) => { if (calm.matches) return; el.classList.remove('enter'); void el.offsetWidth; el.classList.add('enter'); };
function render({ keep, quiet } = {}) {
  if (!st.data) return; const plain = !!st.q || !!TITLE[st.sec], t = !st.q && TITLE[st.sec], m = $('#main');
  B.classList.toggle('plain', plain); B.classList.toggle('in-detail', st.open && !!st.cur); B.classList.toggle('titled', !!t);
  $('#h1').innerHTML = t ? t[0] : V.mix('موقع عربي يرصد مشاريع GitHub الجديدة والصاعدة، ويقول لك ما هي ولماذا برزت.'); $('#sub').textContent = t ? t[1] : '';
  $('#pic').hidden = $('#chipsw').hidden = plain; $('#seg').hidden = st.sec === 'new'; $('#pic-title').textContent = st.sec === 'new' ? 'الأسرع بين الجديدة' : 'الأسرع صعودًا';
  $$('#seg button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.t === st.mode)); $$('#chips button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.cat === st.cat));
  $$('.nav a').forEach((a) => a.dataset.s === st.sec && !st.q ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')); $('#dot').hidden = !folNews();
  if (wide.matches && !plain && !st.open) st.cur = shown()[0]?.n || null; status();
  if (!keep) { m.innerHTML = st.q ? searchPage() : { follow: followPage, about: () => aboutPage(st.data), sites: () => V.sites(SITES) }[st.sec]?.() ?? listPage(); if (!quiet) play(m); }
  else $$('[data-card]').forEach((c) => c.classList.toggle('cur', wide.matches && c.dataset.card === st.cur));
  if (!plain) draw($('#plot'), (st.only ? full().filter(isNew) : full()).slice().sort((a, b) => gain()(b) - gain()(a) || 0).slice(0, 12), gain(), wide.matches ? st.cur : null);
  side(quiet);
}
function side(quiet) {
  const el = $('#side'), plain = B.classList.contains('plain'), r = st.cur && byName(st.cur), show = r && (st.open || (wide.matches && !plain)); el.hidden = !show; el.setAttribute('role', st.open && !wide.matches ? 'main' : 'complementary'); if (!show) { el.replaceChildren(); return; }
  B.classList.toggle('sided', true); el.innerHTML = V.detail(r, ctx({ h: st.open && !wide.matches ? 1 : 2 })); bars(r); if (!quiet) play(el);
}
function bars(r) {
  const b = $$('.bars button'), top = Math.max(...(r.days || [0]), 1), pk = r.days?.lastIndexOf(top); if (!b.length) return;
  b.forEach((x) => { const h = Math.max(2, Math.round(+x.dataset.v / top * 84)); x.firstChild.style.height = `${h}px`; }); pickBar(b[pk] || b.at(-1), r, true);
}
function pickBar(x, r, peak) { $$('.bars button').forEach((b) => b.setAttribute('aria-pressed', b === x)); const v = +x.dataset.v; $('#dayv').textContent = `${peak ? 'أعلى يوم: ' : ''}${V.dayName(V.barDay(r, +x.dataset.i, st.data.day))}، ${v ? A.count(v, 'star') : 'لا نجوم جديدة'}`; }

/* ---------- العناوين ---------- */
const TT = document.title; let came = false;
async function route() {
  if (!st.data) return; let h = ''; try { h = decodeURIComponent(location.hash.slice(1)); } catch { /* رابط مكسور */ }
  if (h.startsWith('add=')) { history.replaceState(null, '', '#follow'); st.sec = 'follow'; render(); return carryIn(h.slice(4)); }
  if (h.startsWith('p/') && /^[\w.-]+\/[\w.-]+$/.test(h.slice(2))) {
    const n = h.slice(2); if (!st.open) st.y = scrollY; const dark = !$('#main').childElementCount;
    if (!byName(n)) { if (dark) render(); return fetchOpen(n); }
    st.cur = byName(n).n; st.open = true; render({ keep: !dark }); document.title = `${V.parts({ n: st.cur })[1]}، راصد`; if (wide.matches) $('.detail').scrollTop = 0; else scrollTo(0, 0); if (!wide.matches) $('#back')?.focus({ preventScroll: true, focusVisible: false }); return;
  }
  const sec = PAGES.includes(h) ? h : 'up', back = st.open && st.sec === sec; st.open = false;
  if (st.sec !== sec) { st.only = st.more = false; if (st.q) clearQ(); folMsg = ''; } st.sec = sec; document.title = TITLE[sec] ? `${TITLE[sec][0]}، راصد` : TT;
  const was = st.cur; render({ quiet: back }); scrollTo(0, back ? st.y : 0); if (back && was) $(`[data-card="${CSS.escape(was)}"] .name a`)?.focus({ preventScroll: true, focusVisible: false }); if (sec === 'follow') refreshFol();
}
const why = (e) => e instanceof D.Limit ? `وصلنا إلى حد ${V.ltr('GitHub')} للطلبات من شبكتك. حاول بعد الساعة ${new Intl.DateTimeFormat('ar-u-nu-latn', { hour: 'numeric', minute: '2-digit' }).format(e.reset)}. بقية الموقع تعمل.` : 'تعذّر الاتصال. تأكد من الإنترنت ثم أعد المحاولة.';
const GONE = 'لم نجد هذا المشروع. ربما حُذف أو صار خاصًا.';
async function fetchOpen(n) {
  toast('نجلب المشروع…', 9000);
  try { const r = await D.repo(n); if (!r) { toast(GONE, 5000); location.replace('#up'); return; } extra.set(n.toLowerCase(), r); extra.set(r.n.toLowerCase(), r); hush(); if (location.hash.slice(3).toLowerCase() === n.toLowerCase()) route(); } catch (e) { toast(why(e), 7000); if (location.hash.startsWith('#p/')) location.replace('#up'); }
}

/* ---------- المتابعة ---------- */
function refreshSeen() { S.sawList(Object.keys(st.data.repos)); const m = S.load(); for (const f of m.fol) { const r = st.data.repos[f.id] || byName(f.n); if (r && !r.at) { f.id = r.id; S.observe(f, r); } } S.save(); }
let busy = false;
async function refreshFol() {
  const m = S.load(), H = 3600000; if (busy || !navigator.onLine || Date.now() < m.limit) return; busy = true; let any = false;
  const need = m.fol.filter((f) => !st.data.repos[f.id] && !(f.r?.at > Date.now() - 6 * H)).slice(0, 20);
  for (const f of need) try { const r = await D.repo(f.n); if (r) { f.id = r.id; S.observe(f, r, true); any = true; } } catch (e) { if (e instanceof D.Limit) { m.limit = e.reset; folMsg = why(e); any = true; } break; }
  busy = false; if (any) { S.save(); if (st.sec === 'follow' && !st.open && document.activeElement?.id !== 'url') render({ quiet: true }); else $('#dot').hidden = !folNews(); }
}
function setFol(n, undo) {
  if (S.isFol(n)) { const u = S.unfollow(n); toast('أُلغيت المتابعة. <button type="button" id="undo">تراجع</button>', 7000); $('#undo').onclick = () => { S.restore(u); hush(); paintFol(n); }; }
  else if (undo) return; else { const r = byName(n); if (!r) return; if (!S.follow(r)) return toast('وصلت إلى 30 مشروعًا. ألغِ متابعة مشروع لتضيف غيره.', 5000); if (r.at) { const f = S.load().fol[0]; f.r = r; S.save(); } toast('تتابعه الآن. يُحفظ في هذا الجهاز فقط.'); }
  paintFol(n);
}
function paintFol(n) {
  if (st.sec === 'follow' && !st.open) return render({ quiet: true });
  $$(`[data-fol="${CSS.escape(n)}"]`).forEach((b) => { const f = document.activeElement === b, t = document.createElement('div'); t.innerHTML = V.folBtn({ n }, S.isFol(n)); const x = t.firstChild; b.replaceWith(x); if (f) x.focus({ preventScroll: true }); });
}
const clean = (s) => s.match(/^\s*(?:https?:\/\/)?(?:www\.)?github\.com\/([\w.-]+)\/([\w.-]+?)(?:\.git)?(?:[/?#].*)?\s*$/i) || s.match(/^\s*([\w-]+)\/([\w.-]+)\s*$/);
async function addUrl() {
  const m = clean($('#url').value), box = $('#msg'), say = (t) => { folMsg = t; box.innerHTML = t; box.hidden = !t; }; if (!m) return say(`هذا ليس رابط مشروع في ${V.ltr('GitHub')}.`);
  const n = `${m[1]}/${m[2]}`; if (S.isFol(n)) return say('هذا المشروع في متابعتك.');
  let r = byName(n); if (!r) { say('نجلب المشروع…'); try { r = await D.repo(n); } catch (e) { return say(why(e)); } if (!r) return say(GONE); extra.set(r.n.toLowerCase(), r); }
  say(''); if (!S.isFol(r.n)) setFol(r.n);
}
async function carryIn(s) {
  const l = [...new Set(s.split(','))].filter((n) => /^[\w.-]+\/[\w.-]+$/.test(n) && !S.isFol(n)).slice(0, S.MAX - S.load().fol.length); if (!l.length) return toast('مشاريع الرابط كلها في متابعتك.', 5000);
  ask('إضافة متابعة', `<p>في الرابط مشاريع: ${l.length}. هل تضيفها إلى متابعتك؟</p>`, 'أضفها', () => { const m = S.load(); for (const n of l) { const r = byName(n); if (r) S.follow(r); else m.fol.push({ n, id: '', at: Date.now() }); } S.save(); render({ quiet: true }); refreshFol(); });
}

/* ---------- نوافذ ورسائل ---------- */
let tt; export function toast(h, ms = 3200) { const t = $('#toast'); t.innerHTML = h; t.classList.add('show'); clearTimeout(tt); tt = setTimeout(hush, ms); }
const hush = () => $('#toast').classList.remove('show');
export function ask(title, html, yes, fn) {
  const d = $('#dlg'); d.innerHTML = `<h2>${title}</h2><div class="dbd">${html}</div><div class="dbtn">${yes ? `<button type="button" class="btn solid" id="dyes">${yes}</button>` : ''}<button type="button" class="btn" id="dno">${yes ? 'لا' : 'إغلاق'}</button></div>`;
  $('#dno').onclick = () => d.close(); if (yes) $('#dyes').onclick = () => { d.close(); fn(); }; d.showModal(); return d;
}
export async function share(title, url) { try { if (navigator.share) return await navigator.share({ title, text: title, url }); await navigator.clipboard.writeText(url); toast('نُسخ الرابط.'); } catch (e) { if (e.name !== 'AbortError') ask('الرابط', `<p class="copy" dir="ltr">${V.esc(url)}</p>`); } }
const HOME = () => location.origin + location.pathname;
function clearQ() { st.q = ''; $('#q').value = ''; B.classList.remove('searching'); }
const hold = () => { const r = st.cur && byName(st.cur); if (r) extra.set(r.n.toLowerCase(), r); }; // المشروع المفتوح يبقى وإن خرج من القائمة
const swap = () => { hold(); st.data = st.next; st.next = null; $('#pill').hidden = true; forget(); refreshSeen(); st.open ? render({ keep: false, quiet: true }) : render({ quiet: true }); };

addEventListener('click', (e) => {
  const t = e.target.closest('button,a'); if (!t || !st.data) return; const d = t.dataset;
  if (st.q && t.closest('.nav,.brand,[data-gocat]')) { clearQ(); if (t.getAttribute('href') === (location.hash || '#up')) render(); }
  if (d.fol) setFol(d.fol); else if (d.cat) { st.cat = d.cat; st.more = st.only = false; render(); toTop(); t.scrollIntoView?.({ block: 'nearest', inline: 'center', behavior: calm.matches ? 'auto' : 'smooth' }); }
  else if (d.gocat || d.opencat) { st.cat = d.gocat || d.opencat; st.only = st.more = false; if (!['up', 'new'].includes(st.sec)) st.sec = 'up'; const to = '#' + st.sec; st.open = false; if (location.hash === to || (!location.hash && to === '#up')) { render(); scrollTo(0, 0); } else location.hash = to; $(`#chips [data-cat="${st.cat}"]`)?.scrollIntoView({ block: 'nearest', inline: 'center' }); }
  else if (d.t) { st.mode = d.t; st.more = false; render(); } else if (d.i && t.closest('.bars')) pickBar(t, byName(st.cur)); else if (d.share) share(`${d.share}: ${A.what(byName(d.share)).text.replace(/[\u2066-\u2069]/g, '')}`, `${HOME()}#p/${d.share}`);
  else if (t.closest('.pt')) location.hash = `p/${t.closest('.pt').dataset.n}`; else if (d.theme) theme(d.theme);
  else switch (t.id) {
    case 'only': st.only = !st.only; st.more = false; render(); $('#only')?.focus({ preventScroll: true }); break;
    case 'more': st.more = true; render({ quiet: true }); $$('.card .name a')[25]?.focus({ preventScroll: true }); break;
    case 'folcat': { const m = S.load(), i = m.cats.indexOf(st.cat); if (i < 0) { m.cats.push(st.cat); toast('جديد هذا المجال يظهر لك في «متابعتي».'); } else m.cats.splice(i, 1); S.save(); render({ quiet: true }); $('#folcat').focus({ preventScroll: true }); } break;
    case 'bye': S.load().hello = 1; S.save(); render({ quiet: true }); break;
    case 'back': if (came) history.back(); else location.hash = st.sec; break;
    case 'carry': share('متابعتي في راصد', `${HOME()}#add=${S.load().fol.map((f) => f.n).join(',')}`); break;
    case 'qopen': B.classList.add('searching'); $('#q').focus(); break; case 'qclose': clearQ(); render(); $('#qopen').focus(); break;
    case 'pill': swap(); scrollTo({ top: 0, behavior: calm.matches ? 'auto' : 'smooth' }); break; case 'again': location.reload(); break;
    case 'install': case 'install2': openInstall(ask, toast); break; case 'sharesite': share('راصد: مشاريع GitHub الجديدة والصاعدة بالعربي', HOME()); break;
  }
  if (t.matches('.name a,.pt button,.same a')) came = true;
});
const toTop = () => { const y = $('#chipsw').offsetTop; if (!wide.matches && scrollY > y) scrollTo(0, y); };
function theme(v) { const m = S.load(); m.theme = v; S.save(); const e = document.documentElement; v === 'auto' ? delete e.dataset.theme : e.dataset.theme = v; $$('[data-theme][aria-pressed]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.theme === v)); bar(); }
function bar() { const c = getComputedStyle(document.documentElement).getPropertyValue('--sky').trim(); let m = $('meta[name=theme-color]:not([media])'); if (!S.load().theme || S.load().theme === 'auto') { m?.remove(); return; } if (!m) { m = document.createElement('meta'); m.name = 'theme-color'; document.head.prepend(m); } m.content = c; }
$('#search').addEventListener('submit', (e) => { e.preventDefault(); $('#q').blur(); });
let qt; $('#q').addEventListener('input', (e) => { clearTimeout(qt); const v = e.target.value.trim(); qt = setTimeout(() => { if (!st.data) return; st.q = v; if (st.open) { st.open = false; history.replaceState(null, '', '#' + st.sec); } render({ quiet: true }); }, 120); });
addEventListener('submit', (e) => { if (e.target.id === 'add') { e.preventDefault(); addUrl(); } }); addEventListener('input', (e) => { if (e.target.id === 'url') e.target.dir = e.target.value ? 'ltr' : 'rtl'; });
addEventListener('keydown', (e) => { if (e.key === '/' && !/INPUT|TEXTAREA/.test(document.activeElement.tagName) && !$('#dlg').open) { e.preventDefault(); if (!wide.matches) B.classList.add('searching'); $('#q').focus(); } else if (e.key === 'Escape' && !$('#dlg').open && st.open && !wide.matches) $('#back')?.click(); else if (e.key === 'Escape' && st.q) { clearQ(); render(); } });
addEventListener('hashchange', route);
let rz, w0 = innerWidth; addEventListener('resize', () => { if (innerWidth === w0) return; w0 = innerWidth; clearTimeout(rz); rz = setTimeout(() => { forget(); render({ quiet: true }); }, 140); });
addEventListener('storage', (e) => { if (e.key === 'rasid.v1' && st.data) { S.reset(); S.load(); if (st.sec === 'follow' && !st.open) render({ quiet: true }); } }); // تبويب آخر غيّر المتابعة
for (const ev of ['online', 'offline']) addEventListener(ev, () => st.data && status());
document.addEventListener('visibilitychange', () => { if (document.hidden) S.beat(); else if (st.data) { if (Date.now() - S.load().last > 36e5) { arrive(); refreshSeen(); if (!st.open) render({ quiet: true }); } S.beat(); status(); if (Date.now() - at() > 3.2 * 3600000) update(); } });
setInterval(() => { if (!document.hidden) { S.beat(); if (st.data) status(); } }, 60000);

/* ---------- البداية ---------- */
let touched = false; for (const ev of ['pointerdown', 'keydown', 'wheel', 'touchstart']) addEventListener(ev, () => { touched = true; }, { passive: true, once: true });
function take(d, first) { if (first || !touched) { const was = st.data; if (was) hold(); st.data = d; if (was) { forget(); refreshSeen(); render({ quiet: true }); } } else { st.next = d; $('#pill').hidden = false; } }
async function update() { const d = await D.remote(st.data ? at() : 0); if (d) take(d, !st.data); return d; }
if (S.load().theme !== 'auto') bar(); setupInstall();
const slow = setTimeout(() => { if (!st.data) $('#load').hidden = false; }, 4000);
const net = D.remote(0), mine = await D.local();
// نسخة حديثة (أقل من دورة تحديث) تُعرض فوراً ولا تُبدّل. وإن كانت قديمة ننتظر الشبكة قليلاً حتى لا تتبدل القائمة أمام القارئ
if (mine && Date.now() - Date.parse(mine.t) > 3.2 * 3600000) await Promise.race([net, new Promise((r) => setTimeout(r, 1800))]).then((d) => { if (d && Date.parse(d.t) > Date.parse(mine.t)) st.data = d; });
st.data ||= mine; if (!st.data) st.data = await net; clearTimeout(slow); $('#load').hidden = true; B.classList.remove('loading');
if (!st.data) $('#main').innerHTML = V.empty(navigator.onLine ? 'تعذّر جلب القائمة.' : 'لا يوجد اتصال، ولا نسخة محفوظة بعد. اتصل بالإنترنت ثم أعد المحاولة.', '<button type="button" class="btn solid" id="again">أعد المحاولة</button>'), $('#again').onclick = () => location.reload();
else { refreshSeen(); await route(); if (stale() > 3.2) net.then((d) => { if (d && Date.parse(d.t) > at()) take(d); }); if (S.load().fol.length) setTimeout(refreshFol, 2500); }
