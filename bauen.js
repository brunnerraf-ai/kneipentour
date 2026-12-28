/* node bauen.js → docs/ (für GitHub Pages) und dist-geraet.html (eine Datei, nur „Ein Gerät“) */
const fs = require('fs'), v = String(Math.floor(Date.now() / 1000)), D = 'docs/', S = ['karten.js', 'regeln.js', 'server.js', 'qrcode.js', 'figuren.js', 'grafik.js', 'brett.js', 'effekte.js', 'casino.js', 'netz.js', 'app.js'], W = ['schrift-schild.woff2', 'schrift-500.woff2', 'schrift-700.woff2'];
fs.rmSync(D, { recursive: true, force: true }); fs.mkdirSync(D);
let h = fs.readFileSync('index.html', 'utf8'); for (const f of [...S, 'stil.css']) h = h.replace(`"${f}"`, `"${f}?v=${v}"`);
fs.writeFileSync(D + 'index.html', h); fs.writeFileSync(D + 'version.txt', v); fs.writeFileSync(D + '.nojekyll', '');
for (const f of [...S, ...W, 'stil.css', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'werbung.mp4', 'werbung-klein.mp4', 'schrift-LIZENZ.txt', 'README.md', 'NOTIZEN.md']) fs.copyFileSync(f, D + f);
fs.writeFileSync(D + 'sw.js', `/* Erst das Netz, ohne Netz die gespeicherte Kopie */
const BOX = 'kneipentour-${v}', FILES = ${JSON.stringify(['./', ...S.map(f => f + '?v=' + v), 'stil.css?v=' + v, ...W, 'manifest.webmanifest', 'icon-192.png'])};
self.addEventListener('install', e => e.waitUntil(caches.open(BOX).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('kneipentour-') && x !== BOX).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => { if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(/[?]v=/.test(e.request.url) ? caches.match(e.request).then(r => r || fetch(e.request)) : fetch(e.request, { cache: 'no-cache' }).catch(() => caches.match(e.request, { ignoreSearch: true }))); });
`);
let css = fs.readFileSync('stil.css', 'utf8'); for (const f of W) css = css.replace(f, 'data:font/woff2;base64,' + fs.readFileSync(f, 'base64'));
let g = fs.readFileSync('index.html', 'utf8').replace(/<link rel="(manifest|icon|apple-touch-icon)"[^>]*>/g, '')
  .replace('</title>', '</title><meta name="claude:search" content="Trinkspiel als Brettspiel für 2 bis 11 Erwachsene auf einem Gerät. Man würfelt sich mit Getränkefiguren durch Kneipen bis zum Dönerstand und zieht Karten: Mutprobe, Wer würde eher, Kategorie, Hausregel, Wasserfall, Becherwurf. Dunkelgrünes Brett mit Bierdeckeln als Feldern. Partyspiel, drinking board game.">').replace(/<link rel="stylesheet"[^>]*>/, () => `<style>${css}</style>`).replace(/<script src=[\s\S]*<\/script>/, () => '<script>window.NUR_GERAET=true;window.WERBUNG="' + fs.readFileSync('werbung-klein.mp4', 'base64') + '"</script>' + S.map(f => `<script>${fs.readFileSync(f, 'utf8').replace(/<\/script/g, '<\\/script')}</script>`).join('\n'));
fs.writeFileSync('dist-geraet.html', g); console.log('Version', v, 'Ein-Gerät-Datei', Math.round(g.length / 1024), 'KB');
