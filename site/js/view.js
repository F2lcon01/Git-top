/* كل ما يُرسم: دوال تأخذ بيانات وترجع نصاً. كل نص من خارج الموقع يمر من esc أو ltr أو mix، ولا style داخل النص (سياسة الأمان تمنعه). */
import * as A from './ar.js';
export const esc = (t) => String(t ?? '').replace(/[\u2066-\u2069\u202a-\u202e]/g, '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const ltr = (t) => `<bdi dir="ltr">${esc(t)}</bdi>`;
const LAT = /[A-Za-z][\w.+#/-]*(?:[ ]?[A-Za-z0-9][\w.+#/-]*)*[+#]?/g;
/** جملة عربية فيها كلمات لاتينية: كل مقطع لاتيني معزول الاتجاه. */
export const mix = (t) => String(t ?? '').replace(/[\u2066-\u2069]/g, '').split(new RegExp(`(${LAT.source})`)).map((p, i) => i % 2 ? ltr(p.replace(/[.]$/, '')) + (/[.]$/.test(p) ? '.' : '') : esc(p)).join('');
export const ic = (n) => `<svg aria-hidden="true"><use href="#i-${n}"/></svg>`;
const arrow = '<svg class="arrow" viewBox="0 0 16 18" aria-hidden="true"><path d="M8 0l8 9h-5v9H5V9H0z"/></svg>';
export const parts = (r) => { const i = r.n.indexOf('/'); return [r.n.slice(0, i), r.n.slice(i + 1)]; };
export const link = (r) => `#p/${r.n}`;
const line = (r) => r.d || r.a ? A.what(r).text : `${A.what(r).text} لم يكتب صاحبه وصفًا.`;

export function folBtn(r, on, wide) {
  return `<button type="button" class="btn fol" data-fol="${esc(r.n)}" aria-pressed="${on}" aria-label="${on ? 'تتابعه، اضغط لإلغاء المتابعة' : 'متابعة'}: ${esc(parts(r)[1])}">${on ? ic('check') + 'تتابعه' : 'متابعة'}</button>`;
}
export function why(r, c) {
  if (c.mode === 'up1') { const s = (r.w || []).find((w) => w[0] === 'spike'); return s ? A.reason(s, r, c.at) : `كسب ${A.count(r.g1, 'star')} في آخر يوم.`; }
  return r.w?.length ? A.reason(r.w[0], r, c.at) : '';
}
const cautionWord = (r) => r.ar ? 'مؤرشف' : (r.x || []).map((x) => A.caution[x]?.[0]).find(Boolean) || '';
/** c: {mode, at, isFol, isNew, cur} */
export function card(r, c) {
  const [o, n] = parts(r), gain = c.mode === 'up1' ? r.g1 : r.g7, w = why(r, c), warn = cautionWord(r), h = c.h || 3;
  return `<article class="card${c.cur === r.n ? ' cur' : ''}" data-card="${esc(r.n)}"><div class="head"><h${h} class="name"><a href="${esc(link(r))}">${ltr(n)}</a><small>${ltr(o)}</small></h${h}>${c.isNew?.(r) ? '<span class="newmark">جديد عليك</span>' : ''}${gain ? `<p class="gain"><b>${ltr('+' + A.num(gain))}</b><small>${c.mode === 'up1' ? 'في آخر يوم' : 'هذا الأسبوع'}</small></p>` : ''}</div>
<p class="what">${mix(line(r))}</p>${c.chg ? c.chg.map((t) => `<p class="chg">${t}</p>`).join('') : w ? `<p class="why">${arrow}<span>${mix(w)}</span></p>` : ''}
<div class="row"><p class="meta"><span>${A.count(r.s, 'star')}</span>${r.l ? ` <span>${ltr(r.l)}</span>` : ''}${warn ? ` <span class="warn">${warn}</span>` : ''}</p>${folBtn(r, c.isFol(r.n))}</div></article>`;
}
export const grid = (l, c) => `<div class="grid">${l.map((r) => card(r, c)).join('')}</div>`;

export function visit(v, count, rel, only) {
  if (v.first || !v.base) return '';
  if (v.now - v.base > 30 * 864e5) return '<p class="visit long">مرّ أكثر من شهر على زيارتك، فهذه قائمة اليوم كاملة.</p>';
  const t = A.span(v.now - v.base), rels = rel ? `<a href="#follow">إصدارات في متابعتك: ${rel}</a>` : '';
  if (!count) return `<p class="visit">لا مشاريع جديدة هنا منذ زيارتك قبل ${t}. ${rels}</p>`;
  return `<div class="visit"><p><b>منذ زيارتك قبل ${t}</b><small>مشاريع جديدة: ${count} ${rels}</small></p><button type="button" class="btn" id="only" aria-pressed="${only}">${only ? 'اعرض الكل' : 'الجديد عليّ فقط'}</button></div>`;
}
export const hello = () => '<p class="hello"><span>هذه مشاريع كسبت نجومًا كثيرة هذا الأسبوع. تابع ما يهمك، وعند عودتك نعرض لك ما تغيّر.</span><button type="button" class="ico" id="bye" aria-label="إخفاء">' + ic('x') + '</button></p>';
export const empty = (text, btn = '') => `<div class="empty"><p>${text}</p>${btn}</div>`;

export function changeText([k, a, b], at) {
  if (k === 'rel') return `صدر الإصدار ${ltr(a)} ${esc(A.ago(b, at))}.`;
  if (k === 'arch') return 'أرشفه صاحبه: لا تحديثات بعد الآن.'; if (k === 'name') return `صار اسمه ${ltr(a)}.`;
  return `كسب ${A.count(a, 'star')} منذ زيارتك.`;
}
const DAYS = new Intl.DateTimeFormat('ar-u-nu-latn-ca-gregory', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' });
export const dayName = (t) => DAYS.format(t);
/** اسم كل يوم في الرسم. end: آخر يوم مكتمل (YYYY-MM-DD). */
export const barDay = (r, i, end) => Date.parse(r.e || end) - (r.days.length - 1 - i) * 864e5;

const LIC = (l) => !l ? 'لا توجد' : l === 'NOASSERTION' ? 'غير معتادة، اقرأها' : ltr(l);
export function detail(r, c) {
  const [o, n] = parts(r), w = A.what(r), ws = (r.w || []).map((x) => A.reason(x, r, c.at)), days = r.days || [], H = c.h || 2;
  const cat = r.k && A.cats[r.k], cau = (r.ar ? ['أرشفه صاحبه: لا تحديثات بعد الآن.'] : []).concat((r.x || []).map((x) => A.caution[x]?.[1]).filter(Boolean));
  const row = (a, b, s) => `<div><dt>${a}${s ? `<small>${s}</small>` : ''}</dt><dd>${b}</dd></div>`; const h = (t) => `<h${H + 1}>${t}</h${H + 1}>`;
  return `<article class="detail"><div class="top"><div class="dbar"><button type="button" class="btn" id="back">${ic('back')}رجوع</button><button type="button" class="btn" data-share="${esc(r.n)}">${ic('share')}مشاركة</button></div>
<h${H} class="dname">${ltr(n)}<small>${ltr(o)}</small></h${H}><p class="what">${mix(line(r))}</p>${ws.length ? `<ul class="whys">${ws.map((x) => `<li class="why">${arrow}<span>${mix(x)}</span></li>`).join('')}</ul>` : ''}
${days.length > 1 ? `<div class="bars" role="group" aria-label="النجوم الجديدة كل يوم">${days.map((v, i) => `<button type="button" data-i="${i}" data-v="${v}"${i >= days.length - 7 ? ' class="wk"' : ''} aria-label="${dayName(barDay(r, i, c.end))}: ${v ? A.count(v, 'star') : 'لا نجوم جديدة'}"><i></i></button>`).join('')}</div>` : ''}
<svg class="land" viewBox="0 0 1440 60" preserveAspectRatio="none" aria-hidden="true"><path class="ground" d="M0 34Q720 -14 1440 34V60H0z"/></svg></div>
<div class="dbody">${days.length > 1 ? '<p class="dayv" id="dayv" aria-live="polite"></p>' : ''}
${h('قبل أن تستخدمه')}<dl class="facts">${row('الرخصة', LIC(r.lc))}${row('آخر تحديث للكود', esc(A.ago(r.p, c.now)))}${r.rl ? row(r.rl.pre ? 'آخر إصدار (تجريبي)' : 'آخر إصدار', `${ltr(r.rl.t)}<small>${esc(A.ago(r.rl.at, c.now))}</small>`) : row('آخر إصدار', 'لم يصدر بعد')}</dl>
${cau.length ? `<ul class="cau">${cau.map((x) => `<li>${mix(x)}</li>`).join('')}</ul>` : ''}
${h('الوصف الأصلي')}${r.d ? `<p class="orig" dir="auto">${esc(r.d)}</p>` : '<p class="orig">لم يكتب صاحبه وصفًا.</p>'}${w.auto ? '<p class="small">السطر العربي في الأعلى ترجمة آلية لهذا الوصف.</p>' : ''}
${h('أرقامه')}<dl class="facts">${row('مجموع النجوم', A.num(r.s))}${row('التفريعات', A.num(r.f), 'نسخ أخذها آخرون ليعدّلوا عليها')}${row('المفتوح حاليًا', A.num(r.i), 'بلاغات وطلبات تعديل لم تُغلق')}${row('لغة البرمجة', r.l ? ltr(r.l) : 'غير محددة')}${row('أُنشئ', esc(A.ago(r.c, c.now)))}</dl>
${cat || r.tp?.length ? `${h('المجال والمواضيع')}<div class="tags">${cat ? `<button type="button" class="btn" data-gocat="${r.k}">${cat}</button>` : ''}${(r.tp || []).map((t) => `<span>${ltr(t)}</span>`).join('')}</div>` : ''}</div>
<div class="act"><p>كثرة النجوم لا تعني أن المشروع آمن.</p><div><a class="btn solid" href="https://github.com/${esc(r.n)}" target="_blank" rel="noopener"><span>افتح في ${ltr('GitHub')}</span></a>${folBtn(r, c.isFol(r.n))}</div></div></article>`;
}

export function sites(groups) {
  return groups.map((g) => `<h2 class="group">${esc(g.name)}</h2><div class="grid tight">${g.items.map((s) => `<a class="card site" href="${esc(s.url)}" target="_blank" rel="noopener"><h3>${mix(s.name)}</h3>${s.en ? `<small>${ltr(s.en)}</small>` : ''}<p>${mix(s.say)}</p></a>`).join('')}</div>`).join('');
}
