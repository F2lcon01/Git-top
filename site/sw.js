/* يجهّز الموقع للعمل بلا اتصال. الصفحة وملفاتها من الجهاز فوراً، والقائمة تجلبها الصفحة بنفسها. */
const VER = '1.0.0-7b780b79', SHELL = 'rasid-' + VER, CORE = ['css/app.css', 'data/seed.json', 'fonts/rubik-arabic-wght-normal.woff2', 'fonts/rubik-latin-wght-normal.woff2', 'icons/apple.png', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon.svg', 'icons/mask-512.png', 'img/more/dawam.webp', 'img/more/hifz.webp', 'img/more/neon.webp', 'img/more/taqwim.webp', './', 'js/about.js', 'js/app.js', 'js/ar.js', 'js/data.js', 'js/early.js', 'js/install-guide.js', 'js/install.js', 'js/more-list.js', 'js/pic.js', 'js/sites.js', 'js/store.js', 'js/view.js', 'manifest.webmanifest'];
self.addEventListener('install', (e) => e.waitUntil(caches.open(SHELL).then((c) => c.addAll(CORE.map((u) => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => /^rasid-/.test(x) && x !== SHELL && x !== 'rasid-data').map((x) => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (e.request.mode === 'navigate') { const home = new URL('./', location.href).pathname; if (u.pathname === home || u.pathname === home + 'index.html') e.respondWith(caches.open(SHELL).then((c) => c.match('./')).then((r) => r || fetch(e.request))); return; }
  e.respondWith(caches.open(SHELL).then((c) => c.match(e.request, { ignoreSearch: true })).then((r) => r || fetch(e.request)));
});
