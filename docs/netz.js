/* Verbindung: schickt Anfragen, hört auf Änderungen, sendet nach Funklöchern neu. Kennt keine Anzeige. */
(function (root) {
  'use strict';
  const URL0 = 'https://nznkivkxxmocwrnhfpyx.supabase.co', KEY0 = 'sb_publishable_oNl-ZJrHaoit3UArTsWWRg_VAlWjROk';
  const KEY = 'kneipentour.v1', ORT = 'kneipentour.geraet.v1';
  const lesen = k => { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch (e) { return {}; } }, merken = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const ich = lesen(KEY);
  if (!ich.token) { ich.token = root.Regeln.kennung(24); merken(KEY, ich); }
  const N = root.Netz = { ich, merken: o => { Object.assign(ich, o); merken(KEY, ich); }, beiNeu: null, beiFunk: null, lokal: false, jetzt: () => Date.now() + versatz };
  let versatz = 0, code = null, v = 0, ws = null, puls = 0, takt = 0, verbunden = false, refs = 1, laeuft = null;

  // „Ein Gerät“: derselbe Server, nur im Handy
  const m = new Map(lesen(ORT).m || []), db = root.Server.speicher(m);
  async function senden(b) {
    if (N.lokal) { const x = await root.Server.anfrage(db, b, Date.now()); merken(ORT, { m: [...m].slice(-1) }); return x; }
    let fehler;
    for (let k = 0; k < 4; k++) {
      const ab = new AbortController(), t = setTimeout(() => ab.abort(), 4500 + k * 2000);
      try {
        const r = await fetch((root.TESTURL || URL0) + '/functions/v1/kneipe', { method: 'POST', headers: { 'content-type': 'application/json', apikey: KEY0 }, body: JSON.stringify(b), signal: ab.signal });
        const x = await r.json(); clearTimeout(t);
        if (x.fehler) { const e = new Error(x.fehler); e.user = true; throw e; }
        if (!r.ok) throw new Error('Server ' + r.status);
        funk(true); return x;
      } catch (e) { clearTimeout(t); if (e.user) throw e; fehler = e; funk(false); if (b.op === 'neu' && k) break; await new Promise(ok => setTimeout(ok, 500 + k * 700)); }
    }
    throw new Error('Keine Verbindung. Prüfe dein Internet.');
  }
  let funkAn = true;
  const funk = an => { if (an !== funkAn) { funkAn = an; if (N.beiFunk) N.beiFunk(an); } };
  function annehmen(x) { if (x.v < v) return; const neu = x.v > v; v = x.v; versatz = x.t - Date.now(); if (N.beiNeu) N.beiNeu(x, neu); }
  N.anfrage = async b => { const x = await senden(Object.assign({ token: ich.token, code }, b)); if (x.sicht.code === code) annehmen(x); return x; };
  N.tun = b => N.anfrage(Object.assign({ op: 'tun', nr: root.Regeln.kennung(8) }, b));
  N.holen = () => laeuft || (laeuft = N.anfrage({ op: 'sehen' }).finally(() => { laeuft = null; }));
  N.betreten = c => { N.verlassen(); code = c; v = 0; if (!N.lokal) { horchen(); schauen(); } };
  N.verlassen = () => { code = null; clearTimeout(takt); clearInterval(puls); verbunden = false; if (ws) { const w = ws; ws = null; w.close(); } };
  // Sicherheitsnetz: auch ohne Direktleitung regelmäßig nachsehen
  function schauen() { clearTimeout(takt); if (!code) return; takt = setTimeout(async () => { if (document.visibilityState === 'visible') try { await N.holen(); } catch (e) { if (e.user && N.beiWeg) return N.beiWeg(e.message); } schauen(); }, verbunden ? 20000 : 2500); }
  function horchen() {
    const c = code; if (!c) return;
    let w; try { w = ws = new WebSocket((root.TESTURL || URL0).replace(/^http/, 'ws') + '/realtime/v1/websocket?apikey=' + KEY0 + '&vsn=1.0.0'); } catch (e) { return; }
    const s = (topic, event, payload) => w.readyState === 1 && w.send(JSON.stringify({ topic, event, payload, ref: String(refs++) }));
    w.onopen = () => { s('realtime:raum:' + c, 'phx_join', { config: { broadcast: { self: false, ack: false }, presence: { key: '' }, postgres_changes: [] } }); clearInterval(puls); puls = setInterval(() => s('phoenix', 'heartbeat', {}), 25000); };
    w.onmessage = e => { let x; try { x = JSON.parse(e.data); } catch (_) { return; }
      if (x.event === 'phx_reply' && x.topic === 'realtime:raum:' + c && x.payload && x.payload.status === 'ok') { verbunden = true; schauen(); N.holen().catch(() => {}); }
      if (x.event === 'broadcast' && x.payload && x.payload.payload && x.payload.payload.v > v) N.holen().then(() => { if (x.payload.payload.v > v) return N.holen(); }).catch(() => {}); };
    w.onclose = () => { if (ws !== w) return; verbunden = false; clearInterval(puls); schauen(); setTimeout(() => { if (ws === w) horchen(); }, 3000); };
  }
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && code && !N.lokal) { N.holen().catch(() => {}); if (!ws || ws.readyState > 1) horchen(); } });
  N.lokalerRaum = () => (m.size ? [...m.keys()].pop() : null);
  N.lokalLeeren = () => { m.clear(); merken(ORT, { m: [] }); };
})(globalThis);
