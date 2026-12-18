// 沒訊號也能打開行程：有網路就抓最新的，3 秒沒回應或離線時用手機裡存的那份。
const CACHE = 'penghu-v1';
const FONT = /^fonts\.(googleapis|gstatic)\.com$/;

self.addEventListener('install', e => e.waitUntil(
  caches.open(CACHE).then(c => c.addAll(['./', 'icon.png'])).then(() => self.skipWaiting())
));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  const font = FONT.test(url.hostname);
  if (e.request.method !== 'GET' || (url.origin !== location.origin && !font)) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const saved = await cache.match(e.request, { ignoreSearch: !font });
    if (font && saved) return saved;
    const fresh = fetch(e.request).then(r => {
      if (r.ok || r.type === 'opaque') cache.put(e.request, r.clone());
      return r;
    });
    if (!saved) return fresh;
    return Promise.race([fresh.catch(() => saved), new Promise(done => setTimeout(done, 3000, saved))]);
  })());
});
