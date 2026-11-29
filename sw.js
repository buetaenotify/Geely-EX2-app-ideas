// Service worker: เก็บหน้าห่อและไอคอนไว้ในเครื่อง เพื่อให้เปิดแอปได้เร็ว
const CACHE = 'ex2-battery-v2';
const FILES = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png',
               './icon-maskable-512.png', './apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys =>
    Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});

// เฉพาะไฟล์ของหน้าห่อเอง: ใช้เน็ตก่อน ถ้าไม่มีเน็ตค่อยใช้ของในเครื่อง
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return;
  e.respondWith(
    fetch(e.request).then(res => {
      const copy = res.clone();
      caches.open(CACHE).then(c => c.put(e.request, copy));
      return res;
    }).catch(() => caches.match(e.request))
  );
});
