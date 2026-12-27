/* Anfragen an einen Raum. Die Datenbank kommt als db herein, damit derselbe Code im Test, auf einem einzelnen Gerät und auf dem Server läuft.
   db: laden(code) → {version,state} | null, speichern(code, version, state) → bool (false = jemand war schneller), anzahl(), aufraeumen(vorMs) */
(function (root) {
  'use strict';
  const R = typeof module !== 'undefined' && module.exports ? require('./regeln.js') : root.Regeln;
  const nein = t => { const e = new Error(t); e.user = true; throw e; };
  const okToken = t => /^[A-Z0-9]{16,40}$/.test(t || '');
  async function anfrage(db, b, now) {
    b = b || {};
    const op = String(b.op || '');
    if (op === 'ping') return { ok: true, weg: await db.aufraeumen(now - 24 * 36e5) };
    if (op === 'neu') {
      await db.aufraeumen(now - 24 * 36e5);
      if ((await db.anzahl()) >= 300) nein('Gerade laufen zu viele Spiele, versuch es später noch einmal');
      for (let k = 0; k < 6; k++) { const r = R.neu(b); r.seit = now; if (await db.speichern(r.code, 0, r)) return { v: 1, t: now, sicht: R.sicht(r), id: null }; }
      nein('Der Raum konnte nicht eröffnet werden');
    }
    const code = String(b.code || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4), token = String(b.token || '');
    for (let k = 0; k < 12; k++) {
      if (k) await new Promise(ok => setTimeout(ok, 15 + Math.random() * 45 * Math.min(k, 6)));
      const x = await db.laden(code);
      if (!x) nein('Diesen Raum gibt es nicht (mehr)');
      const r = x.state, meine = () => Object.keys(r.geheim).find(i => r.geheim[i] === token) || null;
      const fertig = v => ({ v, t: now, sicht: R.sicht(r), id: okToken(token) ? meine() : null, stimme: okToken(token) ? r.stimmen[meine()] || null : null, items: okToken(token) && meine() ? (r.leute.find(p => p.id === meine()) || {}).items || [] : [] });
      if (op === 'sehen') return fertig(x.version);
      if (op === 'dazu') { if (!okToken(token)) nein('Bitte lade die Seite neu'); R.dazu(r, b, token); }
      else if (op === 'tun') {
        const id = r.geraet && b.fuer ? b.fuer : okToken(token) ? meine() : null;
        if (b.nr && r.letzte && r.letzte[id] === b.nr) return fertig(x.version); // doppelt gesendet nach einem Funkloch
        if (b.stand != null && b.stand !== r.nr && !['raus', 'ohne', 'einstellen', 'regelneu', 'regelweg', 'zocken', 'item', 'getrunken'].includes(b.a)) return fertig(x.version); // Knopf gehörte zu einem alten Bild
        R.tun(r, id, b, now);
        if (b.nr) (r.letzte = r.letzte || {})[id] = String(b.nr).slice(0, 20);
      } else nein('Unbekannte Anfrage');
      if (!(op === 'tun' && b.a === 'stimme' && r.phase === 'abstimmung')) { r.nr++; r.seit = now; }
      if (await db.speichern(code, x.version, r)) return fertig(x.version + 1);
    }
    nein('Gerade ist viel los, versuch es noch einmal');
  }
  // Speicher im Gerät selbst: für „Ein Gerät“ und für Tests
  function speicher(m) {
    m = m || new Map();
    return { m, laden: async c => (m.has(c) ? JSON.parse(m.get(c)) : null), anzahl: async () => m.size, aufraeumen: async () => 0,
      speichern: async (c, v, s) => { const x = m.has(c) ? JSON.parse(m.get(c)).version : 0; if (x !== v) return false; m.set(c, JSON.stringify({ version: v + 1, state: s })); return true; } };
  }
  const api = { anfrage, speicher };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Server = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
