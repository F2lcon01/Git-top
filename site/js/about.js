/* صفحة «عن راصد»: كيف يعمل، والمظهر، والمزيد من التطبيقات. */
import { num, short } from './ar.js'; import { mix, esc, ltr } from './view.js'; import { load } from './store.js'; import './more-list.js';
export function aboutPage(D) {
  const M = globalThis.MORE_APPS, th = load().theme, seg = (v, t) => `<button type="button" data-theme="${v}" aria-pressed="${th === v}">${t}</button>`;
  const q = (t, b) => `<details class="qa"><summary>${t}</summary><div>${b.map((x) => `<p>${mix(x)}</p>`).join('')}</div></details>`;
  return `<div class="about"><section class="panel"><h2>كيف يعمل الراصد؟</h2>
<p>${mix(`نراقب ${short(D.watching)} مشروع عام على GitHub، وكل 3 ساعات نقيس من كسب نجومًا أكثر من غيره. الأرقام من واجهة GitHub الرسمية.`)}</p>
${q('كيف ترتبون القائمة؟', ['نرتّبها بحسب النجوم الجديدة مع مراعاة حجم المشروع، حتى لا تسيطر المشاريع الضخمة دائمًا.', 'المشروع الذي عمره أقل من 30 يومًا يظهر في «الجديد»، والأقدم في «الصاعد». ولا نعرض أكثر من مشروعين لصاحب واحد.'])}
${q('هل تخفون مشاريع؟', [`نعم. أخفينا هذا الشهر ${num(D.hidden)} مشروعًا جديدًا، معظمها نجومه كثيرة ولا يكاد أحد ينسخ كوده أو يشارك فيه، أو وصفه عن الغش أو كسر الحماية أو المحتوى الإباحي.`, 'قد نخطئ ونخفي مشروعًا جيدًا. تستطيع متابعته بلصق رابطه في «متابعتي».'])}
${q('هل كثرة النجوم تعني أنه جيد وآمن؟', ['لا. النجوم تقيس الانتباه فقط. قبل أن تشغّل أي مشروع انظر إلى صاحبه ورخصته وآخر تحديث له والمشكلات المفتوحة فيه.'])}
${q('من كتب الوصف العربي؟', ['معظمه ترجمة آلية للوصف الأصلي، وقد تخطئ. الوصف الأصلي تجده داخل صفحة كل مشروع.', 'أما سبب ظهور المشروع فمحسوب من أرقامه، ولا نخمّن لماذا أعجب الناس.'])}
${q('ماذا تحفظون عني؟', ['لا شيء. لا حساب ولا إعلانات ولا تتبّع. متابعتك ووقت زيارتك في جهازك فقط.'])}</section>
<div><section class="panel"><h2>المظهر</h2><div class="seg wide" role="group" aria-label="المظهر">${seg('auto', 'مثل الجهاز')}${seg('light', 'فاتح')}${seg('dark', 'داكن')}</div></section>
<section class="panel"><h2>على جهازك</h2><div class="btns"><button type="button" class="btn" id="install2">ثبّت راصد</button><button type="button" class="btn" id="sharesite">شارك الموقع</button></div></section></div>
<section class="panel" id="moreapps"><h2>المزيد من التطبيقات</h2><div class="apps">${M.apps.map((a) => `<a href="${esc(a.url)}" target="_blank" rel="noopener"><img src="${esc(a.img)}" width="56" height="56" alt="" loading="lazy"><span><b>${mix(a.name)}</b><small>${mix(a.say)}</small></span></a>`).join('')}</div>
<h3>حساباتنا</h3><div class="acc">${M.accounts.map((a) => `<a${a.id === 'site' ? ' class="wide"' : ''} href="${esc(a.url)}" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true" class="ln"><path d="${esc(a.d)}"/></svg><span>${esc(a.name)}<small>${ltr(a.handle)}</small></span></a>`).join('')}</div></section></div>
<p class="small lead">${mix('راصد موقع مستقل، غير تابع لـ GitHub. الأسماء والأوصاف ملك أصحابها.')} <a href="https://github.com/F2lcon01/Git-top" target="_blank" rel="noopener">كود الموقع</a></p>`;
}
