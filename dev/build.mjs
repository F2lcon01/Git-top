/* يبني ما يُولَّد في site: index.html وsw.js والقائمة والمواقع. التشغيل: node dev/build.mjs [--seed <radar.json>]
   بلا مكتبات. نشغله بعد أي تعديل، ونسخة الناتج محفوظة في المستودع لأن الموقع يُنشر كما هو بلا بناء. */
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto';
const ROOT = path.resolve(import.meta.dirname, '..'), P = (...a) => path.join(ROOT, ...a), read = (f) => fs.readFileSync(P(f), 'utf8'), write = (f, s) => { fs.mkdirSync(path.dirname(P(f)), { recursive: true }); fs.writeFileSync(P(f), s); };
const cfg = JSON.parse(read('dev/site.json')), i = process.argv.indexOf('--seed');
if (i > 0) { const d = JSON.parse(fs.readFileSync(process.argv[i + 1])), keep = new Set(), L = {}; // النسخة المرفقة: رأس كل قائمة فقط
  for (const [k, v] of Object.entries(d.lists)) { L[k] = {}; for (const c in v) { L[k][c] = v[c].slice(0, c === 'all' ? 25 : 8); L[k][c].forEach((x) => keep.add(x)); } }
  write('site/data/seed.json', JSON.stringify({ ...d, lists: L, repos: Object.fromEntries(Object.entries(d.repos).filter(([k]) => keep.has(k))) })); }
write('site/js/sites.js', `/* مولّد من dev/sites.json. لا تعدّله هنا. */\nexport const SITES = ${JSON.stringify(JSON.parse(read('dev/sites.json')).groups, null, 1)};\n`);
const seed = JSON.parse(read('site/data/seed.json')), A = await import(P('site/js/ar.js')), V = await import(P('site/js/view.js'));
const list = seed.lists.up7.all.slice(0, 15).map((id) => { const r = seed.repos[id]; return `<li><a href="https://github.com/${V.esc(r.n)}">${V.ltr(r.n)}</a>: ${V.mix(A.what(r).text)} ${V.mix(A.reason(r.w[0], r, Date.parse(seed.t)))}</li>`; }).join('');
const mods = ['view', 'ar', 'store', 'data', 'pic', 'sites', 'about', 'install', 'more-list'].map((m) => `<link rel="modulepreload" href="js/${m}.js">`).join('');
write('site/index.html', read('src/index.html').replaceAll('__URL__', cfg.url).replace('__PRELOAD__', mods).replace('__CHIPS__', `<button type="button" data-cat="all" aria-pressed="true">الكل</button>${Object.entries(A.cats).map(([k, v]) => `<button type="button" data-cat="${k}">${v}</button>`).join('')}`).replace('__LIST__', list).replace('__DATE__', V.dayName(Date.parse(seed.t))));
write('site/robots.txt', `User-agent: *\nAllow: /\nSitemap: ${cfg.url}sitemap.xml\n`);
write('site/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${cfg.url}</loc><changefreq>daily</changefreq></url></urlset>\n`);
write('site/manifest.webmanifest', JSON.stringify({ id: './', name: 'راصد: مشاريع GitHub', short_name: 'راصد', description: 'مشاريع GitHub الجديدة والصاعدة بالعربي، ولماذا برزت.', lang: 'ar', dir: 'rtl', start_url: './', scope: './', display: 'standalone', background_color: '#9FD8F3', theme_color: '#9FD8F3', categories: ['developer', 'news'], icons: [{ src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' }, { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' }, { src: 'icons/mask-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }], shortcuts: [{ name: 'الجديد', url: './#new' }, { name: 'متابعتي', url: './#follow' }], related_applications: [{ platform: 'webapp', url: `${cfg.url}manifest.webmanifest` }] }, null, 1));
const all = (d) => fs.readdirSync(P('site', d), { withFileTypes: true }).flatMap((e) => e.isDirectory() ? all(path.join(d, e.name)) : [path.join(d, e.name)]);
const core = all('').filter((f) => !/^(sw\.js|robots\.txt|sitemap\.xml|_headers)$|OFL|share\.png|^\./.test(f)).sort(), hash = crypto.createHash('sha256'); core.forEach((f) => hash.update(f).update(fs.readFileSync(P('site', f))));
const sw = read('src/sw.js'); hash.update(sw); const ver = `${cfg.version}-${hash.digest('hex').slice(0, 8)}`;
write('site/sw.js', sw.replace('__VER__', ver).replace("'__CORE__'", core.map((f) => `'${f === 'index.html' ? './' : f}'`).join(', '))); console.log('بُني', ver, core.length, 'ملفاً');
