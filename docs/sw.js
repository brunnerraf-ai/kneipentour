/* Erst das Netz, ohne Netz die gespeicherte Kopie */
const BOX = 'kneipentour-1798380579', FILES = ["./","karten.js?v=1798380579","regeln.js?v=1798380579","server.js?v=1798380579","qrcode.js?v=1798380579","figuren.js?v=1798380579","grafik.js?v=1798380579","brett.js?v=1798380579","effekte.js?v=1798380579","casino.js?v=1798380579","netz.js?v=1798380579","app.js?v=1798380579","stil.css?v=1798380579","schrift-schild.woff2","schrift-500.woff2","schrift-700.woff2","manifest.webmanifest","icon-192.png"];
self.addEventListener('install', e => e.waitUntil(caches.open(BOX).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('kneipentour-') && x !== BOX).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => { if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(/[?]v=/.test(e.request.url) ? caches.match(e.request).then(r => r || fetch(e.request)) : fetch(e.request, { cache: 'no-cache' }).catch(() => caches.match(e.request, { ignoreSearch: true }))); });
