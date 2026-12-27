/* Erst das Netz, ohne Netz die gespeicherte Kopie */
const BOX = 'kneipentour-1798378344', FILES = ["./","karten.js?v=1798378344","regeln.js?v=1798378344","server.js?v=1798378344","qrcode.js?v=1798378344","figuren.js?v=1798378344","grafik.js?v=1798378344","brett.js?v=1798378344","effekte.js?v=1798378344","netz.js?v=1798378344","app.js?v=1798378344","stil.css?v=1798378344","schrift-schild.woff2","schrift-500.woff2","schrift-700.woff2","manifest.webmanifest","icon-192.png"];
self.addEventListener('install', e => e.waitUntil(caches.open(BOX).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('kneipentour-') && x !== BOX).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => { if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(/[?]v=/.test(e.request.url) ? caches.match(e.request).then(r => r || fetch(e.request)) : fetch(e.request, { cache: 'no-cache' }).catch(() => caches.match(e.request, { ignoreSearch: true }))); });
