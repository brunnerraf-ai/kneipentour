// Nachgebauter Server zum Testen: Dateien + /functions/v1/kneipe, mit künstlicher Verzögerung
const http = require('http'), fs = require('fs'), path = require('path'), S = require('../server.js'), db = S.speicher(), LAG = +process.env.LAG || 0;
http.createServer((q, a) => {
  if (q.method === 'POST') { let t = ''; q.on('data', d => t += d).on('end', async () => { await new Promise(o => setTimeout(o, LAG)); let x; try { x = await S.anfrage(db, JSON.parse(t), Date.now()); } catch (e) { if (!e.user) console.error(e); x = { fehler: e.message }; } a.setHeader('content-type', 'application/json'); a.end(JSON.stringify(x)); }); return; }
  const f = path.join(__dirname, '..', q.url.split('?')[0] === '/' ? 'index.html' : q.url.split('?')[0]);
  fs.readFile(f, (e, d) => { if (e) { a.statusCode = 404; return a.end(); } a.setHeader('content-type', { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.webmanifest': 'application/json' }[path.extname(f)] || 'application/octet-stream'); a.end(f.endsWith('index.html') ? String(d).replace('<script src="karten', '<script>TESTURL=location.origin</script><script src="karten') : d); });
}).listen(8123);
