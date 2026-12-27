/* Erst das Netz, ohne Netz die gespeicherte Kopie */
const BOX = 'kneipentour-1798403130', FILES = ["./","karten.js?v=1798403130","regeln.js?v=1798403130","server.js?v=1798403130","qrcode.js?v=1798403130","figuren.js?v=1798403130","grafik.js?v=1798403130","brett.js?v=1798403130","effekte.js?v=1798403130","casino.js?v=1798403130","netz.js?v=1798403130","app.js?v=1798403130","stil.css?v=1798403130","schrift-schild.woff2","schrift-500.woff2","schrift-700.woff2","manifest.webmanifest","icon-192.png"];
self.addEventListener('install', e => e.waitUntil(caches.open(BOX).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('kneipentour-') && x !== BOX).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => { if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(/[?]v=/.test(e.request.url) ? caches.match(e.request).then(r => r || fetch(e.request)) : fetch(e.request, { cache: 'no-cache' }).catch(() => caches.match(e.request, { ignoreSearch: true }))); });
