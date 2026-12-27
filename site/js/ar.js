/* العربية: العدد مع المعدود، والأسباب، والمدد. كل جملة عن رقم تمر من هنا وحده. */
const RULE = new Intl.PluralRules('ar');
//            واحد            اثنان       3-10       11-99       100 وما شابه
const NOUN = {
  star: ['نجمة واحدة', 'نجمتين', 'نجوم', 'نجمة', 'نجمة'],
  day: ['يوم', 'يومين', 'أيام', 'يومًا', 'يوم'],
  hour: ['ساعة', 'ساعتين', 'ساعات', 'ساعة', 'ساعة'],
  minute: ['دقيقة', 'دقيقتين', 'دقائق', 'دقيقة', 'دقيقة'],
  month: ['شهر', 'شهرين', 'أشهر', 'شهرًا', 'شهر'],
  times: ['ضعف', 'ضعفي', 'أضعاف', 'ضعفًا', 'ضعف'],
};
export const num = (n) => Math.round(n).toLocaleString('en-US');
/** رقم مختصر بلا معدود: 12.4 ألف */
export function short(n) {
  n = Math.round(n); if (n < 10000) return num(n);
  const [v, few, many] = n < 999500 ? [n / 1000, 'آلاف', 'ألف'] : [n / 1e6, 'ملايين', 'مليون'];
  const x = v < 100 ? Math.round(v * 10) / 10 : Math.round(v);
  return Number.isInteger(x) && RULE.select(x) === 'few' ? `${x} ${few}` : `${x} ${many}`;
}
export function count(n, noun) {
  n = Math.round(n); const f = NOUN[noun];
  if (n >= 10000) return `${short(n)} ${f[4]}`;
  if (n === 1) return f[0]; if (n === 2) return f[1];
  const c = RULE.select(n); return `${num(n)} ${c === 'few' ? f[2] : c === 'many' ? f[3] : f[4]}`;
}
const DAY = 86400000;
export const daysSince = (date, now = Date.now()) => Math.max(0, Math.floor((now - Date.parse(date)) / DAY));
/** «قبل 3 أيام»، «اليوم» */
export function ago(date, now = Date.now()) {
  const d = daysSince(date, now);
  if (d === 0) return 'اليوم'; if (d === 1) return 'أمس';
  if (d < 45) return `قبل ${count(d, 'day')}`; if (d < 365) return `قبل ${count(Math.round(d / 30.4), 'month')}`;
  const y = Math.floor(d / 365); return y === 1 ? 'قبل سنة' : y === 2 ? 'قبل سنتين' : `قبل ${y} ${RULE.select(y) === 'few' ? 'سنوات' : 'سنة'}`;
}
/** مدة قصيرة بين وقتين: للتحديث والزيارة */
export function span(ms) {
  const m = ms / 60000; if (m < 1.5) return 'دقيقة'; if (m < 60) return count(m, 'minute');
  if (m < 60 * 36) return count(m / 60, 'hour'); return count(m / 1440, 'day');
}

const CAT = { sec: 'الأمن السيبراني', agent: 'وكلاء الذكاء', ai: 'نماذج الذكاء', dev: 'أدوات المطورين', web: 'الويب', mobile: 'الجوال', desk: 'برامج الحاسب', infra: 'الخوادم والبيانات', media: 'الألعاب والوسائط', hw: 'العتاد والروبوتات', learn: 'تعلّم ومراجع' };
export const cats = CAT;

/** جملة السبب. r: المشروع كما في radar.json، at: وقت البيانات (الأسباب صحيحة بتاريخها). */
export function reason([type, a, b, c], r, at) {
  switch (type) {
    case 'born': return `أُنشئ ${ago(r.c, at)}، وجمع ${count(a, 'star')}.`;
    case 'young': return `أُنشئ ${ago(r.c, at)}، وجمع ${count(a, 'star')} حتى الآن.`;
    case 'back': return b < 1 ? `مشروع قديم عاد للواجهة: كسب ${count(a, 'star')} خلال 7 أيام بعد هدوء طويل.` : `مشروع قديم عاد للواجهة: كسب ${count(a, 'star')} خلال 7 أيام، ومعدله قبلها ${count(b, 'star')} في الأسبوع.`;
    case 'spike': return `كسب ${count(a, 'star')} في يوم واحد، ${b > 10 ? 'أكثر من 10 أضعاف' : `نحو ${count(b, 'times')}`} معدله اليومي.`;
    case 'grow': return a >= 100 ? `قفزت نجومه من ${short(b)} إلى ${short(c)} في أسبوع.` : `زادت نجومه ${num(a)}% في أسبوع، من ${short(b)} إلى ${short(c)}.`;
    case 'major': return `صدر إصداره الكبير \u2068${a}\u2069 ${ago(b, at)}.`;
    case 'mile': return `تجاوز ${count(a, 'star')} ${b <= 1 ? 'أمس' : `قبل ${count(b, 'day')}`}.`;
    case 'steady': return `يكسب النجوم بثبات منذ 4 أسابيع، منها ${count(a, 'star')} في آخر أسبوع.`;
    case 'first': return `الأكثر كسبًا للنجوم في ${CAT[a]} خلال 7 أيام.`;
    case 'week': return `كسب ${count(a, 'star')} خلال 7 أيام.`;
    default: return '';
  }
}
export const caution = {
  nolicense: ['بلا رخصة', 'بلا رخصة: لا إذن واضح باستخدام الكود أو تعديله.'],
  oddlicense: ['', 'رخصته غير معتادة، اقرأها قبل الاستخدام.'],
  newowner: ['حساب جديد', 'حساب صاحبه عمره أقل من شهر.'],
  quietstars: ['', 'نجومه كثيرة مقارنة بالنشاط حوله.'],
  manyforks: ['', 'عدد تفريعاته مرتفع مقارنة بنجومه.'],
  cve: ['راجع الكود', 'مشروع حديث عن ثغرة أمنية: راجع الكود قبل تشغيله، فبعضها قد يضر جهازك.'],
  idle: ['هادئ', 'لم يُحدَّث الكود منذ مدة طويلة.'],
};
const KIND = { ext: 'إضافة متصفح', mobile: 'تطبيق جوال', mcp: 'خادم MCP', cli: 'أداة سطر أوامر', list: 'قائمة مراجع', learn: 'مادة تعليمية', lib: 'مكتبة برمجية', model: 'نموذج ذكاء اصطناعي', desk: 'برنامج حاسب', any: 'مشروع' };
const FIELD = { sec: 'للأمن السيبراني', agent: 'لوكلاء الذكاء الاصطناعي', ai: 'للذكاء الاصطناعي', dev: 'للمطورين', web: 'للويب', mobile: 'للجوال', desk: 'للحاسب', infra: 'للخوادم والبيانات', media: 'للألعاب والوسائط', hw: 'للعتاد والروبوتات', learn: 'للتعلّم' };
/** السطر العربي: المترجم إن وُجد، وإلا من كلماتنا. */
export function what(r) {
  if (r.a) return { text: r.a, auto: true };
  const f = r.k && !(r.kd === 'desk' && r.k === 'desk') && !(r.kd === 'learn' && r.k === 'learn') && !(r.kd === 'mobile' && r.k === 'mobile') && !(r.kd === 'model') ? ' ' + FIELD[r.k] : '';
  return { text: `${KIND[r.kd] || KIND.any}${f}${r.l ? `، بلغة \u2068${r.l}\u2069` : ''}.`, auto: false };
}
