// 离线缓存：改了文件后把版本号 +1，手机上就会更新
const CACHE = 'pocket-list-v4';
const FILES = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png', './apple-touch-icon.png',
  './img/scene.webp', './img/hedgehog.webp', './img/empty-shop.webp', './img/empty-memo.webp',
  './img/cat-veg.webp', './img/cat-meat.webp', './img/cat-staple.webp', './img/cat-drink.webp', './img/cat-home.webp', './img/cat-care.webp', './img/cat-other.webp'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// 先用网络拿最新版本，没网时用缓存
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request)
      .then(res => {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, copy));
        return res;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});
