/* التثبيت والتحديث. أي متصفح وما خطواته في install-guide.js (نفس الملف في كل أدواتنا). */
const G = window.InstallGuide, $ = (s) => document.querySelector(s); let I, redo = null;
const cant = () => /^d-(none|oldmac)$/.test(I.kind);
const paint = () => { const b = $('#install'); if (b) b.hidden = I.alone() || I.have || cant(); redo?.(); };
export function setup() {
  I = G.watch(window, () => paint()); paint(); if (new URLSearchParams(location.search).has('install')) addEventListener('load', () => setTimeout(() => $('#install2')?.click() || $('#install').click(), 400));
  if ('serviceWorker' in navigator && location.protocol !== 'file:') worker();
}
const steps = () => {
  const g = G.guide(I.kind, 'ar'); if (I.have || I.alone()) return '<p>راصد مثبّت على جهازك. تجد أيقونته مع تطبيقاتك.</p>';
  if (I.now()) return '<p>يفتح من أيقونته بلا شريط المتصفح، ويعرض آخر قائمة بلا إنترنت.</p><button type="button" class="btn solid big" id="inow">ثبّته الآن</button>';
  return `<p>يفتح من أيقونته بلا شريط المتصفح، ويعرض آخر قائمة بلا إنترنت.</p><ol class="steps">${g.steps.map((x) => `<li>${x}</li>`).join('')}</ol>${g.note ? `<p class="small">${g.note}</p>` : ''}${g.chrome ? '<button type="button" class="btn solid big" id="ichrome">افتحه في كروم</button>' : ''}${!g.can || I.kind === 'i-other' ? '<button type="button" class="btn big" id="icopy">انسخ رابط التثبيت</button>' : ''}`;
};
export function openInstall(ask, toast) {
  const url = location.origin + location.pathname + '?install', d = ask('ثبّت راصد على جهازك', '<div id="ibox"></div>');
  redo = () => { const b = $('#ibox'); if (!b) return; b.innerHTML = steps(); const on = (id, fn) => { const x = $(id); if (x) x.onclick = fn; };
    on('#inow', async () => { if (await I.run() === 'accepted') { d.close(); toast('يتثبّت الآن، وتجد أيقونته مع تطبيقاتك.', 5000); } }); on('#ichrome', () => { location.href = G.chromeLink(url); }); on('#icopy', () => navigator.clipboard.writeText(url).then(() => toast('نُسخ الرابط.'), () => { b.insertAdjacentHTML('beforeend', '<p class="copy" dir="ltr"></p>'); b.lastChild.textContent = url; })); };
  redo(); d.addEventListener('close', () => { redo = null; }, { once: true });
}
/** النسخة الجديدة تصل وحدها: تُجهّز في الخلفية وتبدأ والصفحة مخفية، فلا يتغير شيء أمام القارئ. */
async function worker() {
  let had = !!navigator.serviceWorker.controller, due = false; const go = () => { if (due && document.hidden && !document.querySelector('dialog[open]')) location.reload(); };
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (!had) { had = true; return; } due = true; go(); });
  document.addEventListener('visibilitychange', () => { go(); if (!document.hidden) reg?.update().catch(() => {}); });
  let reg; try { reg = await navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }); } catch { /* تصفح خاص */ }
}
