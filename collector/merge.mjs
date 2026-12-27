/* يضم السطور العربية إلى القوائم والذاكرة. التشغيل: node collector/merge.mjs <مجلد البيانات> <ar.json> */
import fs from 'node:fs'; import path from 'node:path'; import zlib from 'node:zlib';
import { accept } from './arabic.mjs';
const [, , DIR, AR] = process.argv; if (!fs.existsSync(AR)) { console.log('لا سطور عربية هذه المرة'); process.exit(0); }
const add = JSON.parse(fs.readFileSync(AR)), P = (f) => path.join(DIR, f);
const todo = new Map(JSON.parse(fs.readFileSync(P('todo.json'))).map((x) => [x.id, x]));
const S = JSON.parse(zlib.gunzipSync(fs.readFileSync(P('state.json.gz')))), D = JSON.parse(fs.readFileSync(P('radar.json'))); let n = 0;
for (const [id, a] of Object.entries(add)) {
  const x = todo.get(id); if (!x || x.h !== a.h) continue;
  const t = a.t ? accept(a.t, [x.n.split('/')[1], x.d, ...(x.tp || []), x.l].join(' ')) : '';
  S.ar[id] = { h: x.h, t: t || '' }; if (t && D.repos[id]) { D.repos[id].a = t; n++; }
}
fs.writeFileSync(P('radar.json'), JSON.stringify(D)); fs.writeFileSync(P('state.json.gz'), zlib.gzipSync(JSON.stringify(S), { level: 9 })); console.log('سطور مضافة', n);
