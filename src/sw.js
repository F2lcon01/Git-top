/* يجهّز الموقع للعمل بلا اتصال. الصفحة وملفاتها من الجهاز فوراً، والقائمة تجلبها الصفحة بنفسها. */
const VER = '__VER__', SHELL = 'rasid-' + VER, CORE = ['__CORE__'];
self.addEventListener('install', (e) => e.waitUntil(caches.open(SHELL).then((c) => c.addAll(CORE.map((u) => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => /^rasid-/.test(x) && x !== SHELL && x !== 'rasid-data').map((x) => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (e.request.mode === 'navigate') { const home = new URL('./', location.href).pathname; if (u.pathname === home || u.pathname === home + 'index.html') e.respondWith(caches.open(SHELL).then((c) => c.match('./')).then((r) => r || fetch(e.request))); return; }
  e.respondWith(caches.open(SHELL).then((c) => c.match(e.request, { ignoreSearch: true })).then((r) => r || fetch(e.request)));
});
