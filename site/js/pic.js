/* صورة الأفق: كل كرة مشروع. الارتفاع نجومه الجديدة، والحجم مجموع نجومه. الحركة transform فقط. */
import { ltr, esc, parts } from './view.js'; import { count, num } from './ar.js';
let drawn = '';
/** l: المشاريع مرتبة، gain: دالة الكسب، cur: المختار على الشاشة العريضة. */
export function draw(plot, l, gain, cur) {
  const W = plot.clientWidth, H = plot.clientHeight; if (!W) return;
  const max = W < 480 ? 4 : W < 700 ? 6 : 8, list = l.slice(0, max), key = list.map((r) => r.id).join() + gain.name + max;
  if (!list.length) { plot.replaceChildren(); drawn = ''; return; }
  const top = Math.max(...list.map(gain), 1), big = W > 600, R = big ? 26 : 19, land = big ? 24 : 16, room = 38, slot = W / list.length, high = Math.max(...list.map((r) => r.s));
  const by = [...list].sort((a, b) => gain(b) - gain(a)), half = Math.ceil(list.length / 2);
  const x = (r) => { const i = by.indexOf(r); return W - slot * ((i < half ? i * 2 : (i - half) * 2 + 1) + .5); };
  const fresh = key !== drawn;
  if (fresh) plot.innerHTML = list.map((r) => `<div class="pt" data-n="${esc(r.n)}"><span class="trail"></span><button type="button" aria-label="${esc(parts(r)[1])}: كسب ${count(gain(r), 'star')}. افتح التفاصيل"><span class="disc"></span><span class="tag"><b>${ltr(parts(r)[1])}</b><i>${ltr('+' + num(gain(r)))}</i></span></button></div>`).join('');
  const els = [...plot.children];
  const place = (up) => list.forEach((r, i) => {
    const d = Math.max(7, R * Math.sqrt(Math.max(r.s, 200) / high)), y = land + d + (H - land - room - 2 * d) * Math.sqrt(gain(r) / top), s = els[i].style;
    s.left = `${x(r).toFixed(1)}px`; s.setProperty('--d', `${(2 * d).toFixed(1)}px`); s.setProperty('--mw', `${Math.round(slot - 4)}px`);
    s.setProperty('--y', up ? y.toFixed(1) : -40); s.setProperty('--ty', up ? (y / H).toFixed(3) : 0); els[i].classList.toggle('on', r.n === cur);
  });
  if (fresh) { place(false); void plot.offsetWidth; } place(true); drawn = key;
}
export const forget = () => { drawn = ''; };
