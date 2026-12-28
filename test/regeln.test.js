const R = require('../regeln.js'), S = require('../server.js'), K = require('../karten.js'), A = require('assert');
for (const k in R.ANZAHL) A.equal(K.K[k].length, R.ANZAHL[k], 'Kartenzahl ' + k);
const T = i => 'T'.repeat(16) + i, wahl = a => a[Math.floor(Math.random() * a.length)];
(async () => {
  const stat = {};
  for (const n of [2, 3, 4, 6, 8, 11]) for (const min of [30, 60]) {
    let z = 0; const art = {};
    const N = 250;
    for (let g = 0; g < N; g++) {
      const db = S.speicher(), geraet = g % 4 === 0; let now = 1e12;
      let x = await S.anfrage(db, { op: 'neu', geraet, minuten: min }, now); const c = x.sicht.code, ids = [];
      for (let i = 0; i < n; i++) { x = await S.anfrage(db, { op: 'dazu', code: c, token: T(i), name: 'P' + i, figur: i % 3, fern: i % 5 === 4 }, now); ids.push(x.id); }
      A.equal(new Set(x.sicht.leute.map(p => p.figur)).size, n);
      const tun = async (id, b) => { x = await S.anfrage(db, { op: 'tun', code: c, token: T(ids.indexOf(id)), fuer: geraet ? id : undefined, stand: x.sicht.nr, nr: Math.random().toString(36).slice(2), ...b }, now); A(!JSON.stringify(x.sicht).includes('TTTTTTTT')); A(!('stimmen' in x.sicht) && !('fallen' in x.sicht) && !('werbung' in x.sicht)); A(!x.sicht.zug || x.sicht.zug.zahl <= 8); };
      await tun(ids[0], { a: 'regelneu', text: '<b>Wer lacht</b>, trinkt' }); A(!/[<>]/.test(x.sicht.eigene[0].t));
      await tun(ids[0], { a: 'start' });
      let s, k = 0;
      while ((s = x.sicht).phase !== 'ende') {
        A(++k < 3000, 'hängt: ' + s.phase); now += 5000;
        const me = s.leute[s.dran].id, ar = s.karte && s.karte.art;
        for (const p of s.leute) A(p.feld >= 0 && p.feld < s.brett.length && p.striche >= 0 && p.gut >= 0 && p.gut <= 8 && (s.geraet ? p.items.length <= 3 : p.items === undefined && p.taschen <= 3));
        const rr = JSON.parse(db.m.get(c)).state, hat = id => rr.leute.find(p => p.id === id).items; let tat = false;
        if (Math.random() < .5) { if (s.phase === 'wurf' && !s.benutzt) { const w = hat(me).find(q => !R.RETTER.includes(q)); if (w) { await tun(me, { a: 'item', was: w, wen: s.leute[(s.dran + 1) % s.leute.length].id }); tat = true; A(x.sicht.streich.was === w); stat.i = (stat.i || 0) + 1; } }
          else if (s.phase === 'ergebnis') { const t = s.ergebnis.trinken.find(t => t.n && hat(t.id).some(q => R.RETTER.includes(q))); if (t) { const w = hat(t.id).find(q => R.RETTER.includes(q)); await tun(t.id, { a: 'item', was: w, wen: s.leute.find(p => p.id !== t.id).id }); tat = true; { const m = x.sicht.ergebnis.trinken.find(q => q.id === t.id).n; A.equal(m, w === 'kumpel' ? t.n : w === 'halbe' ? Math.floor(t.n / 2) : 0); } stat.i = (stat.i || 0) + 1; } } }
        if (tat) continue;
        if (s.phase === 'wurf' && s.leute[s.dran].gut && !s.geschenkt && Math.random() < .5) { await tun(me, { a: 'schenken', wen: s.leute[(s.dran + 1) % s.leute.length].id }); A(x.sicht.ergebnis.trinken.length <= 2); }
        else if (s.phase === 'wurf') { z++; await tun(me, { a: 'wurf', taxi: s.leute[s.dran].striche >= 2 && Math.random() < .5 }); if (x.sicht.karte) art[x.sicht.karte.art] = (art[x.sicht.karte.art] || 0) + 1; }
        else if (s.phase === 'wahl') await tun(me, { a: 'wahl', art: wahl(R.STAPEL) });
        else if (s.phase === 'abstimmung') { for (const p of s.leute) if (x.sicht.phase === 'abstimmung') await tun(p.id, { a: 'stimme', wen: ['alle', 'nie'].includes(ar) ? wahl(['ja', 'nein']) : wahl(s.leute).id }); A.equal(x.sicht.phase, 'ergebnis'); }
        else if (s.phase === 'ergebnis' && s.ergebnis.slot && s.ergebnis.slot.topf) { stat.g = (stat.g || 0) + 1; await A.rejects(tun(me, { a: 'weiter' })); const an = {}; for (let q = 0; q < 5; q++) { const o = wahl(s.leute.filter(p => p.id !== me)).id; an[o] = (an[o] || 0) + 1; } await tun(me, { a: 'verteilen', an }); A.equal(x.sicht.ergebnis.trinken.reduce((q, t) => q + t.n, 0), 5); }
        else if (s.phase === 'ergebnis' && s.ergebnis.trinken.some(t => !t.zock && t.n && t.n < 5) && Math.random() < .4) { const t = s.ergebnis.trinken.find(t => !t.zock && t.n && t.n < 5); await tun(t.id, { a: 'zocken' }); }
        else if (s.phase === 'ergebnis') { if (!geraet) for (const t of s.ergebnis.trinken) if (t.n && t.id !== me) { if (now % 3) await tun(t.id, { a: 'getrunken' }); else { await A.rejects(S.anfrage(db, { op: 'tun', code: c, token: T(ids.indexOf(me)), a: 'weiter' }, now - 4000), /noch/); now += 45000; break; } } await tun(me, { a: 'weiter' }); }
        else if (ar === 'item') { if (!s.karte.auf) await tun(me, { a: 'oeffnen' }); else await tun(me, { a: 'weiter' }); }
        else if (ar === 'slot') { stat.z = (stat.z || 0) + 1; await tun(me, { a: 'ziehen', risiko: Math.random() < .3 }); A(x.sicht.ergebnis.slot); }
        else if (ar === 'regel' && Math.random() < .2) await tun(me, { a: 'regelselbst', text: 'Regel ' + Math.random() })
        else if (ar === 'mut') await tun(me, { a: wahl(['geschafft', 'trinke']) });
        else if (['kategorie', 'becher', 'eher', 'alle', 'nie'].includes(ar)) await tun(me, { a: 'verlierer', wen: [wahl(s.leute).id] });
        else await tun(me, { a: 'weiter' });
        if (x.sicht.ergebnis) for (const t of x.sicht.ergebnis.trinken) A(t.n >= 0 && t.n <= 5);
        if (ar === 'werbung') stat._werbung = (stat._werbung || 0) + 1;
        if (R.EVENTS.includes(ar)) { stat['_' + ar] = (stat['_' + ar] || 0) + 1; stat.h = (stat.h || 0) + 1; }
      }
      A(s.sieger); await tun(s.sieger, { a: 'erlass', was: g % 5, wen: s.leute.find(p => p.id !== s.sieger).id, text: 'Alle singen' }); A.equal(x.sicht.erlass.nr, g % 5);
    }
    stat[n + ' Leute, ' + min + ' min'] = { Felder: R.brett(n, min).length, Zuege: +(z / N).toFixed(1), Minuten: +(z / N * 42 / 60).toFixed(0), ...Object.fromEntries(Object.entries(art).map(([a, b]) => [a, +(b / N).toFixed(1)])) };
  }
  console.log('Happy Hours', stat.h); console.log('Items benutzt', stat.i); console.log('Gewinnchance Automat', (stat.g / stat.z * 100).toFixed(1) + ' %'); delete stat.g; delete stat.z; console.log(Object.keys(stat).filter(k => k[0] === '_').map(k => { const v = k + ' ' + stat[k]; delete stat[k]; return v; }).join(', ')); delete stat.h; delete stat.i; console.table(stat);
  // Einzelfälle
  const db = S.speicher(); let now = 1e12, x = await S.anfrage(db, { op: 'neu' }, now); const c = x.sicht.code;
  for (let i = 0; i < 11; i++) await S.anfrage(db, { op: 'dazu', code: c, token: T(i), name: 'N' + i }, now);
  await A.rejects(S.anfrage(db, { op: 'dazu', code: c, token: T(11), name: 'X' }, now), /11/);
  await A.rejects(S.anfrage(db, { op: 'tun', code: c, token: T(3), a: 'start' }, now), /Starten darf/);
  await A.rejects(S.anfrage(db, { op: 'tun', code: c, token: 'FALSCHFALSCHFALSCH', a: 'start' }, now), /nicht in diesem/);
  x = await S.anfrage(db, { op: 'tun', code: c, token: T(0), a: 'start' }, now);
  const d = x.sicht.dran, zug = { op: 'tun', code: c, token: T(d), a: 'wurf', nr: 'EINS', stand: x.sicht.nr };
  const [e, f] = await Promise.all([S.anfrage(db, zug, now), S.anfrage(db, zug, now)]);
  A.equal(e.sicht.zuege, 1); A.equal(f.sicht.zuege, 1); // doppelt gesendet zählt einmal
  // alle gehen nacheinander, das Spiel bleibt heil
  for (let i = 0; i < 10; i++) { x = await S.anfrage(db, { op: 'tun', code: c, token: T(i), a: 'raus' }, now); A(x.sicht.phase === 'ende' || x.sicht.dran < x.sicht.leute.length); }
  A.equal(x.sicht.phase, 'ende');
  console.log('Regeln in Ordnung');
})().catch(e => { console.error(e); process.exit(1); });
