/* Reine Spielregeln: keine Anzeige, kein Netz. Läuft gleich im Handy, auf dem Server und im Test.
   r = Raum (mit Geheimnissen), sicht(r) = was alle sehen dürfen. */
(function (root) {
  'use strict';
  const MAX = 11, MIN = 2, STAPEL = ['mut', 'eher', 'kategorie', 'alle', 'regel', 'nie'], FARBEN = STAPEL,
    ANZAHL = { mut: 100, eher: 100, kategorie: 100, alle: 100, regel: 100, nie: 100, ereignis: 40 },
    ORTE = ['Eckkneipe', 'Karaokebar', 'Cocktailbar', 'Club', 'Späti'], TAXI = 3, HOECHST = 5, KONTO = 8, WALZE = ['doener', 'bier', 'wasser', 'breze', 'stern'], ZUG_SEK = 42;
  // Items: RETTER helfen bei der eigenen Strafe, die anderen setzt man vor dem eigenen Wurf ein. OHNEZIEL: keine Person auswählen
  const RETTER = ['schild', 'umleitung', 'kumpel', 'spiegel', 'halbe', 'flasche'], ITEMS = RETTER.concat('banane', 'klaue', 'doppel', 'amor', 'tausch', 'scooter'), OHNEZIEL = ['schild', 'doppel', 'spiegel', 'halbe', 'flasche', 'scooter'], TASCHE = 3, ERLASSE = 5;
  const EVENTS = ['happy', 'strom', 'razzia', 'kisten', 'liebe'], FALLEN = 5;
  const nein = t => { const e = new Error(t); e.user = true; throw e; };
  const zufall = n => { const a = new Uint32Array(1); globalThis.crypto.getRandomValues(a); return a[0] % n; };
  let wuerfel = zufall; // im Test austauschbar
  const kennung = n => { let s = ''; while (s.length < n) s += 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'[zufall(31)]; return s; };
  const name = s => String(s || '').replace(/[^\p{L}\p{N} ._-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 12);
  const mischen = n => { const a = [...Array(n).keys()]; for (let i = n - 1; i > 0; i--) { const j = wuerfel(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  const laenge = (leute, minuten, seiten) => Math.round(minuten * 60 / ZUG_SEK / leute * ((seiten + 1) / 2 + 0.85 + 0.13 * leute));
  const augen = (leute, minuten) => [4, 3].find(s => laenge(leute, minuten, s) <= 62) || 3; // wenige Leute: kleinerer Würfel, sonst ist man zu schnell da
  // Länge des Bretts so, dass die gewünschte Zeit ungefähr passt
  function brett(leute, minuten) {
    const seiten = augen(leute, minuten), n = Math.max(24, Math.min(60, laenge(leute, minuten, seiten))), f = Array(n).fill('karte');
    f[0] = 'start'; f[n - 1] = 'ziel';
    ORTE.forEach((o, i) => { f[Math.round((i + 1) * (n - 1) / (ORTE.length + 1))] = 'ort' + i; });
    const extra = ['item', 'slot', 'wasserfall', 'item', 'ereignis', 'becher', 'slot', 'item', 'ereignis'];
    for (let i = 3, k = 0; i < n - 1; i += 3) { const j = f[i] === 'karte' ? i : i + 1; if (f[j] === 'karte') f[j] = extra[k++ % extra.length]; }
    return f;
  }
  function neu(o) {
    o = o || {};
    return { code: kennung(4), phase: 'lobby', nr: 0, leute: [], geheim: {}, geraet: !!o.geraet, minuten: [30, 60, 90].includes(o.minuten) ? o.minuten : 60, schluck: [1, 2, 3].includes(o.schluck) ? o.schluck : 2,
      brett: null, dran: 0, zug: null, karte: null, stimmen: {}, ergebnis: null, regel: null, eigene: [], zuege: 0, stapel: {}, sieger: null };
  }
  const wer = (r, id) => r.leute.find(p => p.id === id);
  const ich = r => r.leute[r.dran];
  const spaeter = (r, now) => now - (r.seit || now) > 45000;
  const trinkt = (r, ids, n) => {
    r.ergebnis = { trinken: ids.map(id => ({ id, n })), text: '' }; r.phase = 'ergebnis';
    const l = r.paar; if (!l) return; // Liebesalarm: das Paar trinkt zusammen
    for (const [x, y] of [[l.a, l.b], [l.b, l.a]]) if (ids.includes(x) && !ids.includes(y) && wer(r, y)) { r.ergebnis.trinken.push({ id: y, n, via: wer(r, x).name }); break; }
  };
  const menge = r => (r.happy ? Math.min(4, r.schluck * 2) : r.schluck); // Happy Hour: doppelt, aber nie mehr als 4
  const konto = (p, n) => { p.gut = Math.max(0, Math.min(KONTO, (p.gut || 0) + n)); }; // Schlucke zum Verteilen
  const satz = t => String(t || '').replace(/[<>\p{C}]/gu, ' ').replace(/\s+/g, ' ').trim().slice(0, 90);
  // Wer trinken muss, bestätigt selbst. So bleibt Zeit für Items und Zocken. Nach 40 Sekunden Stillstand geht es auch ohne.
  const WARTE = 40000, offene = r => (r.geraet || !r.ergebnis ? [] : r.ergebnis.trinken.filter(t => t.n && !t.ok && wer(r, t.id)));
  const strich = (r, p, n) => { p.striche = Math.max(0, p.striche + n); };

  function dazu(r, o, token) {
    const alt = r.leute.find(p => r.geheim[p.id] === token);
    if (alt) return alt.id;
    if (r.phase === 'ende') nein('Dieses Spiel ist schon vorbei');
    if (r.leute.length >= MAX) nein('Es sind schon ' + MAX + ' Leute dabei');
    const nm = name(o.name);
    if (!nm) nein('Bitte gib einen Namen ein');
    if (r.leute.some(p => p.name.toLowerCase() === nm.toLowerCase())) nein('Den Namen gibt es schon');
    const frei = [...Array(MAX).keys()].filter(i => !r.leute.some(p => p.figur === i)), w = +o.figur;
    const id = kennung(6), hinten = r.leute.length && r.phase !== 'lobby' ? Math.min(...r.leute.map(p => p.feld)) : 0;
    r.leute.push({ id, name: nm, figur: frei.includes(w) ? w : frei[0], ohne: !!o.ohne, fern: !!o.fern, feld: hinten, striche: 0, gut: 0, items: r.phase === 'lobby' ? [] : [ITEMS[wuerfel(ITEMS.length)]] });
    r.geheim[id] = token;
    return id;
  }
  function weg(r, id) {
    const i = r.leute.findIndex(p => p.id === id);
    if (i < 0) return;
    const warDran = i === r.dran;
    r.leute.splice(i, 1); delete r.geheim[id]; delete r.stimmen[id];
    for (const k in r.stimmen) if (r.stimmen[k] === id) delete r.stimmen[k];
    if (i < r.dran) r.dran--;
    if (r.phase === 'lobby' || r.phase === 'ende') return;
    if (r.leute.length < MIN) { r.phase = 'ende'; r.sieger = r.leute.length ? r.leute[0].id : null; return; }
    r.dran %= r.leute.length;
    if (r.ergebnis) r.ergebnis.trinken = r.ergebnis.trinken.filter(t => t.id !== id);
    if (r.zug && r.zug.partner === id) r.zug.partner = null;
    if (r.paar && [r.paar.a, r.paar.b].includes(id)) r.paar = null;
    if (warDran) { r.karte = r.ergebnis = null; r.stimmen = {}; r.phase = 'wurf'; } else if (r.phase === 'abstimmung') pruefen(r);
  }
  const finden = p => { p.items = p.items || []; if (p.items.length >= TASCHE) return null; const w = ITEMS[wuerfel(ITEMS.length)]; p.items.push(w); return w; };
  const streich = (r, was, von, wen, n) => { r.streich = { nr: (r.streich ? r.streich.nr : 0) + 1, was, von, wen: wen || null, n: n || 0 }; };
  function start(r) {
    if (r.phase !== 'lobby') nein('Läuft schon');
    if (r.leute.length < MIN) nein('Ihr braucht mindestens ' + MIN + ' Leute');
    r.brett = brett(r.leute.length, r.minuten); r.augen = augen(r.leute.length, r.minuten); r.dran = wuerfel(r.leute.length); r.phase = 'wurf'; r.leute.forEach(p => { p.items = [ITEMS[wuerfel(ITEMS.length)]]; }); Object.assign(r, { werbung: Math.round(r.brett.length * (40 + wuerfel(21)) / 100), happy: 0, strom: 0, paar: null, eventAb: r.leute.length + 1, letztesEvent: null, fallen: {}, entdeckt: {} });
    // Fallen liegen versteckt auf gewöhnlichen Kartenfeldern, etwa eine auf 9 Felder
    const platz = r.brett.map((f, i) => (f === 'karte' && i > 2 ? i : 0)).filter(Boolean); for (let k = Math.round(r.brett.length / 9); k > 0 && platz.length; k--) r.fallen[platz.splice(wuerfel(platz.length), 1)[0]] = wuerfel(FALLEN);
  }
  function ziehen(r, art) {
    if (art === 'becher' && (ich(r).fern || r.leute.filter(p => !p.fern).length < 2)) art = STAPEL[wuerfel(STAPEL.length)]; // wer woanders sitzt, kann nicht werfen
    let i = 0;
    if (ANZAHL[art]) { if (!(r.stapel[art] || []).length) r.stapel[art] = mischen(ANZAHL[art]); i = r.stapel[art].pop(); }
    const offen = art === 'regel' ? r.eigene.filter(e => !e.dran) : [];
    r.karte = { art, i }; if (art === 'wasserfall') r.karte.g = wuerfel(ANZAHL.alle); // trifft nur eine Gruppe
    r.stimmen = {}; r.ergebnis = null;
    r.phase = ['eher', 'alle', 'nie'].includes(art) && !r.geraet ? 'abstimmung' : 'karte';
    if (art === 'regel') {
      r.regel = { i, von: ich(r).id };
      if (offen.length && wuerfel(3)) { const e = offen[wuerfel(offen.length)]; e.dran = true; r.karte.text = r.regel.text = e.t; r.karte.von = e.von; } // eigene Regeln kommen bevorzugt dran
    }
  }
  function wurf(r, taxi) {
    const p = ich(r);
    if (taxi) { if (p.striche < 2) nein('Ein Taxi kostet 2 Striche'); strich(r, p, -2); }
    const eins = 1 + wuerfel(r.augen || 6), zwei = r.happy || r.doppel ? 1 + wuerfel(r.augen || 6) : 0, zahl = eins + zwei, farbe = FARBEN[wuerfel(6)], von = p.feld, ziel = r.brett.length - 1;
    p.feld = Math.min(ziel, von + zahl + (taxi ? TAXI : 0));
    r.zuege++; r.doppel = false;
    r.zug = { wer: p.id, zahl, zwei, farbe, von, nach: p.feld, taxi: !!taxi, partner: null };
    const f = r.brett[p.feld];
    if (f === 'ziel') { r.phase = 'ende'; r.sieger = p.id; r.karte = null; return; }
    // An jedem Ort gibt es für den, der hält, einen Strich
    if (f.startsWith('ort')) { strich(r, p, 1); r.zug.ort = +f.slice(3); }
    if (r.fallen && r.fallen[p.feld] != null) { r.karte = { art: 'falle', i: r.fallen[p.feld] }; r.entdeckt[p.feld] = r.karte.i; delete r.fallen[p.feld]; r.stimmen = {}; r.ergebnis = null; r.phase = 'karte'; return; }
    if (f === 'karte' || f.startsWith('ort')) { if (farbe === 'joker') r.phase = 'wahl'; else ziehen(r, farbe); } else ziehen(r, f);
  }
  function pruefen(r, zwang) {
    const da = r.leute.length, n = Object.keys(r.stimmen).length;
    if (n < da && !zwang) return;
    if (['alle', 'nie'].includes(r.karte.art)) { trinkt(r, r.leute.filter(p => r.stimmen[p.id] === 'ja').map(p => p.id), menge(r)); if (!r.ergebnis.trinken.length) r.ergebnis.text = 'Niemand gibt es zu. Glück gehabt!'; return; }
    const z = {}; for (const k in r.stimmen) z[r.stimmen[k]] = (z[r.stimmen[k]] || 0) + 1;
    const top = Math.max(0, ...Object.values(z));
    trinkt(r, r.leute.filter(p => top && z[p.id] === top).map(p => p.id), menge(r));
    r.ergebnis.zaehlung = z;
    if (!top) r.ergebnis.text = 'Keiner hat abgestimmt.';
  }
  function ereignis(r) {
    const p = ich(r), max = r.brett.length - 2, geh = (q, n) => { q.feld = Math.max(0, Math.min(max, q.feld + n)); }; // ins Ziel kommt man nur per Wurf
    let nochmal = false;
    switch (r.karte.i % 8) {
      case 0: geh(p, 3); break;
      case 1: geh(p, -3); break;
      case 2: { const a = r.leute.filter(q => q !== p), q = a[wuerfel(a.length)]; [p.feld, q.feld] = [q.feld, p.feld]; r.zug.partner = q.id; break; }
      case 3: geh(p, 5); break;
      case 4: geh(p, -2); break;
      case 5: r.leute.forEach(q => strich(r, q, 1)); break;
      case 6: nochmal = true; break;
      case 7: r.leute.forEach(q => geh(q, 2)); break;
    }
    return nochmal;
  }
  // Spielautomat: 35 % Gewinn (drei gleiche: 5 Schlucke verteilen), 35 % knapp daneben (Paar, nichts passiert), 30 % Niete.
  // Erhöhen: bei Gewinn 3 Striche extra, bei Niete doppelte Strafe.
  const GEWINN = 35, TOPF = 5;
  function ziehenSlot(r, risiko) {
    const p = ich(r), u = wuerfel(100), a = wuerfel(5), b = (a + 1 + wuerfel(4)) % 5, c = [0, 1, 2, 3, 4].filter(x => x !== a && x !== b)[wuerfel(3)], W = i => WALZE[i]; let w, t, tr = [], n = 0; const e = { risiko: !!risiko };
    if (u < GEWINN) {
      w = [W(a), W(a), W(a)]; e.topf = TOPF; const extra = [];
      let st = risiko ? 3 : 0; if (w[0] === 'doener') st += 3; if (st) { strich(r, p, st); extra.push(st + ' Striche'); }
      if (w[0] === 'stern') { const it = finden(p); if (it) extra.push('1 Item'); else { strich(r, p, 1); extra.push('1 Strich'); } }
      if (w[0] === 'breze') { p.feld = Math.min(r.brett.length - 2, p.feld + 3); extra.push('3 Felder vor'); }
      t = p.name + ' verteilt ' + TOPF + ' Schlucke' + (extra.length ? '. Dazu: ' + extra.join(' und ') : '') + '!';
    } else if (u < GEWINN + 35) { w = wuerfel(3) ? [W(a), W(a), W(b)] : [W(b), W(a), W(a)]; t = 'Knapp daneben! ' + p.name + ' trinkt nichts.'; }
    else { w = [W(a), W(b), W(c)]; tr = [p.id]; n = risiko ? 2 : 1; t = 'Niete. ' + p.name + ' trinkt ' + (n === 1 ? '1 Schluck.' : n + ' Schlucke.'); }
    trinkt(r, tr, n); r.ergebnis.text = t; r.ergebnis.slot = Object.assign(e, { w });
  }
  function weiter(r, nochmal) {
    r.karte = r.ergebnis = null; r.stimmen = {}; r.zug = r.zug && r.zug.partner ? r.zug : null; r.phase = 'wurf';
    if (!nochmal) { r.dran = (r.dran + 1) % r.leute.length; if (r.happy) r.happy--; if (r.strom) r.strom--; if (r.paar && --r.paar.rest <= 0) r.paar = null; r.geschenkt = r.benutzt = false; }
    if (r.werbung && Math.max(...r.leute.map(p => p.feld)) >= r.werbung) { r.werbung = 0; r.karte = { art: 'werbung', i: 0 }; r.phase = 'karte'; r.pause = true; return; } // einmal pro Spiel, etwa in der Mitte
    if (r.zuege >= (r.wasserAb || 12)) { r.wasserAb = r.zuege + Math.max(10, r.leute.length * 2); r.karte = { art: 'wasser', i: 0 }; r.phase = 'karte'; r.pause = true; } else if (!nochmal && !r.happy && !r.strom && !r.paar && r.zuege >= r.eventAb && !wuerfel(Math.max(3, r.leute.length))) event(r); // kommt spontan, nicht nach Plan
  }
  function event(r) {
    const l = EVENTS.filter(e => e !== r.letztesEvent), art = l[wuerfel(l.length)], k = { art, i: 0 }, n = r.leute.length;
    if (art === 'razzia') { const v = Math.max(...r.leute.map(p => p.feld)), vorn = r.leute.filter(p => p.feld === v); k.a = vorn[wuerfel(vorn.length)].id; }
    if (art === 'liebe') { const a = wuerfel(n); k.a = r.leute[a].id; k.b = r.leute[(a + 1 + wuerfel(n - 1)) % n].id; }
    r.letztesEvent = art; r.eventAb = r.zuege + n + 2; r.karte = k; r.phase = 'karte'; r.pause = true;
  }
  function eventLos(r) {
    const k = r.karte, n = r.leute.length;
    if (k.art === 'happy') { r.happy = n; r.wasserAb = r.zuege + n; } // danach gleich Wasser
    if (k.art === 'strom') r.strom = n;
    if (k.art === 'razzia') { const p = wer(r, k.a); if (p) p.feld = Math.max(0, p.feld - 4); }
    if (k.art === 'kisten') r.leute.forEach(p => { if (!finden(p)) strich(r, p, 1); });
    if (k.art === 'liebe' && wer(r, k.a) && wer(r, k.b)) r.paar = { a: k.a, b: k.b, rest: n };
    r.karte = null; r.phase = 'wurf'; r.pause = false;
  }
  function falle(r) {
    const p = ich(r), w = r.karte.i;
    if (w === 0) p.feld = Math.max(0, p.feld - 4);
    if (w === 1) { if ((p.items || []).length) p.items.splice(wuerfel(p.items.length), 1); else strich(r, p, -1); }
    if (w === 2) { trinkt(r, [p.id], 2); return true; }
    if (w === 3) strich(r, p, -2);
    if (w === 4) { strich(r, p, 3); finden(p); }
    return false;
  }
  // Ein Zug. id = wer drückt. b = { a: Aktion, … }
  function tun(r, id, b, now) {
    const a = b.a, p = wer(r, id), chef = r.leute[0] && r.leute[0].id === id, dran = r.geraet || (ich(r) && ich(r).id === id);
    if (!p) nein('Du bist nicht in diesem Spiel');
    const darf = () => { if (!dran && !chef && !spaeter(r, now)) nein('Du bist gerade nicht dran'); };
    if (a === 'einstellen') { if (!chef || r.phase !== 'lobby') nein('Das geht gerade nicht'); if ([30, 60, 90].includes(b.minuten)) r.minuten = b.minuten; if ([1, 2, 3].includes(b.schluck)) r.schluck = b.schluck; return; }
    if (a === 'start') { if (!chef) nein('Starten darf nur ' + r.leute[0].name); start(r); return; }
    if (a === 'raus') { const ziel = b.wen || id; if (ziel !== id && !chef) nein('Das darf nur ' + r.leute[0].name); weg(r, ziel); return; }
    if (a === 'ohne') { p.ohne = !p.ohne; return; }
    if (a === 'nochmal') { if (r.phase !== 'ende') nein('Das Spiel läuft noch'); r.leute.forEach(q => { q.feld = 0; q.striche = 0; q.gut = 0; q.items = []; }); r.eigene.forEach(e => { e.dran = false; }); Object.assign(r, { phase: 'lobby', zug: null, karte: null, stimmen: {}, ergebnis: null, regel: null, zuege: 0, wasserAb: 0, sieger: null, happy: 0, strom: 0, paar: null, fallen: {}, entdeckt: {}, erlass: null, streich: null, doppel: false, benutzt: false, geschenkt: false, pause: false, dran: 0 }); return; }
    if (a === 'stimme') {
      if (r.phase !== 'abstimmung') nein('Die Abstimmung ist schon vorbei');
      if (['alle', 'nie'].includes(r.karte.art) ? !['ja', 'nein'].includes(b.wen) : !wer(r, b.wen)) nein('Diese Wahl gibt es nicht');
      r.stimmen[id] = b.wen; pruefen(r); return;
    }
    if (a === 'auswerten') { if (r.phase !== 'abstimmung') nein('Die Abstimmung ist schon vorbei'); darf(); if (!Object.keys(r.stimmen).length && !spaeter(r, now)) nein('Es hat noch niemand abgestimmt'); pruefen(r, true); return; }
    if (a === 'wurf') { if (r.phase !== 'wurf') nein('Jetzt wird nicht gewürfelt'); darf(); wurf(r, b.taxi); return; }
    if (a === 'wahl') { if (r.phase !== 'wahl') nein('Jetzt gibt es nichts zu wählen'); darf(); if (!STAPEL.includes(b.art)) nein('Diesen Stapel gibt es nicht'); ziehen(r, b.art); return; }
    if (a === 'regelneu') { // vorab oder nebenbei eine eigene Regel in den Stapel legen
      const t = satz(b.text); if (t.length < 4) nein('Schreib eine Regel mit mindestens 4 Zeichen'); if (r.eigene.length >= 30) nein('Es sind schon 30 eigene Regeln drin');
      if (r.eigene.some(e => e.t.toLowerCase() === t.toLowerCase())) nein('Die Regel gibt es schon'); r.eigene.push({ t, von: p.name, dran: false }); return;
    }
    if (a === 'regelweg') { const i = r.eigene.findIndex(e => e.t === b.text); if (i < 0) return; if (!chef && r.eigene[i].von !== p.name) nein('Das darf nur ' + r.leute[0].name); r.eigene.splice(i, 1); return; }
    if (a === 'regelselbst') { if (r.phase !== 'karte' || r.karte.art !== 'regel') nein('Jetzt gibt es keine Regel zu ändern'); darf(); const t = satz(b.text); if (t.length < 4) nein('Schreib eine Regel mit mindestens 4 Zeichen'); r.regel = { i: r.karte.i, von: ich(r).id, text: t }; r.karte.text = t; r.karte.von = ich(r).name; return; }
    if (a === 'ziehen') { if (r.phase !== 'karte' || r.karte.art !== 'slot') nein('Hier steht kein Automat'); darf(); ziehenSlot(r, b.risiko); return; }
    if (a === 'oeffnen') { if (r.phase !== 'karte' || r.karte.art !== 'item' || r.karte.auf) nein('Hier steht keine Kiste'); darf(); const g = ich(r); r.karte.auf = true; r.karte.was = finden(g); if (!r.karte.was) strich(r, g, 2); return; }
    if (a === 'erlass') { // der Döner-Sieger darf genau einmal bestimmen
      if (r.phase !== 'ende' || !r.sieger) nein('Noch hat niemand den Döner'); if (!r.geraet && id !== r.sieger) nein('Das darf nur, wer den Döner hat'); if (r.erlass) nein('Der Erlass steht schon');
      const nr = +b.was; if (!(nr >= 0 && nr < ERLASSE)) nein('Diesen Erlass gibt es nicht'); const e = { nr };
      if (nr === 0) { if (!wer(r, b.wen) || b.wen === r.sieger) nein('Such jemand anderen aus'); e.wen = b.wen; } if (nr === 1) { e.text = satz(b.text); if (e.text.length < 4) nein('Schreib ein Gesetz mit mindestens 4 Zeichen'); }
      r.erlass = e; return;
    }
    if (a === 'item') {
      const w = String(b.was), i = (p.items || []).indexOf(w), andere = r.leute.filter(q => q !== p); let z = wer(r, b.wen); if (i < 0) nein('Das hast du nicht (mehr)');
      if (!OHNEZIEL.includes(w) && (!z || z === p)) nein('Such jemand anderen aus');
      if (RETTER.includes(w)) {
        const t = r.phase === 'ergebnis' && r.ergebnis.trinken.find(q => q.id === id); if (!t || !t.n) nein('Das geht nur, wenn du gerade trinken musst');
        if (w === 'flasche') z = andere[wuerfel(andere.length)]; if (w === 'spiegel') z = ich(r) !== p ? ich(r) : andere[wuerfel(andere.length)];
        const n = t.n, dazuN = () => { const o = r.ergebnis.trinken.find(q => q.id === z.id); if (o) { o.n = Math.min(HOECHST, o.n + n); o.via = p.name; o.zock = null; o.item = null; o.ok = false; } else r.ergebnis.trinken.push({ id: z.id, n, via: p.name }); };
        if (w === 'schild') { t.n = 0; t.item = w; } else if (w === 'halbe') { t.war2 = n; t.n = Math.floor(n / 2); t.item = w; } else if (w !== 'kumpel') { t.n = 0; t.item = w; t.auf = z.name; dazuN(); } else { t.item = w; t.auf = z.name; dazuN(); }
        p.items.splice(i, 1); streich(r, w, id, z && !['schild', 'halbe'].includes(w) ? z.id : null, w === 'halbe' ? t.n : n); return;
      }
      if (r.phase !== 'wurf' || !ich(r) || ich(r).id !== id) nein('Das geht nur vor deinem eigenen Wurf'); if (r.benutzt) nein('Nur ein Item pro Zug');
      let n = 0;
      if (w === 'banane') { n = Math.min(4, z.feld); z.feld -= n; }
      if (w === 'klaue') { const dieb = z.items || []; if (dieb.length) { p.items.splice(i, 1); p.items.push(dieb.splice(wuerfel(dieb.length), 1)[0]); r.benutzt = true; streich(r, w, id, z.id, 0); return; } n = Math.min(2, z.striche); strich(r, z, -n); strich(r, p, n); }
      if (w === 'doppel') r.doppel = true;
      if (w === 'scooter') { n = Math.min(r.brett.length - 2, p.feld + 4) - p.feld; p.feld += n; }
      if (w === 'tausch') [p.feld, z.feld] = [z.feld, p.feld];
      if (w === 'amor') { const l = r.leute.filter(q => q !== z), m = l[wuerfel(l.length)]; p.items.splice(i, 1); r.benutzt = true; streich(r, w, id, z.id, 2); r.streich.mit = m.id; r.karte = null; trinkt(r, [z.id, m.id], 2); r.ergebnis.text = 'Brüderschaft! Arme verschränken und trinken.'; r.ergebnis.geschenk = true; return; }
      p.items.splice(i, 1); r.benutzt = true; streich(r, w, id, z && !OHNEZIEL.includes(w) ? z.id : null, n); return;
    }
    if (a === 'verteilen') { // Automatengewinn: genau so viele Schlucke, wie im Topf sind, auf beliebige andere
      const e = r.phase === 'ergebnis' && r.ergebnis.slot; if (!e || !e.topf) nein('Hier gibt es nichts zu verteilen'); darf(); const g = ich(r), an = b.an && typeof b.an === 'object' ? b.an : {}, l = r.leute.filter(q => q !== g && Number.isInteger(an[q.id]) && an[q.id] > 0);
      if (l.reduce((x, q) => x + an[q.id], 0) !== e.topf) nein('Verteile genau ' + e.topf + ' Schlucke');
      r.ergebnis = { trinken: l.map(q => ({ id: q.id, n: Math.min(HOECHST, an[q.id]) })), text: g.name + ' verteilt den Gewinn!', gewinn: true }; return;
    }
    if (a === 'getrunken') { const t = r.phase === 'ergebnis' && r.ergebnis.trinken.find(q => q.id === id); if (!t || !t.n) nein('Du musst gerade nichts trinken'); t.ok = true; return; }
    if (a === 'zocken') { // doppelt oder nichts auf die eigene Strafe
      const t = r.phase === 'ergebnis' && r.ergebnis.trinken.find(q => q.id === id); if (!t || t.zock || !t.n || t.n >= HOECHST) nein('Hier kannst du gerade nicht zocken');
      if (wuerfel(2)) { t.zock = 'gewonnen'; t.war = t.n; konto(p, t.n); t.n = 0; } else { t.zock = 'verloren'; t.war = t.n; t.n = Math.min(HOECHST, t.n * 2); } return;
    }
    if (a === 'schenken') { // gesammelte Schlucke an jemanden weitergeben, einmal pro Zug
      if (r.phase !== 'wurf') nein('Verteilen kannst du nur, bevor du würfelst'); if (!dran) nein('Du bist gerade nicht dran'); const g = ich(r), z = wer(r, b.wen); if (!z || z === g) nein('Such jemand anderen aus');
      if (!g.gut) nein('Du hast keine Schlucke zum Verteilen'); if (r.geschenkt) nein('Nur einmal pro Zug'); const n = Math.min(4, g.gut); konto(g, -n); r.geschenkt = true; trinkt(r, [z.id], n); r.ergebnis.text = g.name + ' gibt einen aus!'; r.ergebnis.geschenk = true; return;
    }
    if (a === 'uhr') { if (r.phase !== 'karte' || !['kategorie', 'wasserfall'].includes(r.karte.art)) nein('Hier läuft keine Uhr'); darf(); r.karte.uhr = now + 10000; return; }
    if (a === 'geschafft' || a === 'trinke') {
      if (r.phase !== 'karte' || r.karte.art !== 'mut') nein('Das passt gerade nicht'); darf();
      if (a === 'geschafft') { strich(r, ich(r), 1); trinkt(r, [], 0); r.ergebnis.text = ich(r).name + ' hat es durchgezogen und bekommt einen Strich!'; } else trinkt(r, [ich(r).id], menge(r));
      return;
    }
    if (a === 'verlierer') {
      const alleArt = r.geraet && r.karte && ['alle', 'nie'].includes(r.karte.art);
      if (r.phase !== 'karte' || !(['kategorie', 'becher', 'eher'].includes(r.karte.art) || alleArt)) nein('Das passt gerade nicht'); darf();
      const ids = (Array.isArray(b.wen) ? b.wen : [b.wen]).filter((x, i, l) => wer(r, x) && l.indexOf(x) === i);
      if (!ids.length && !alleArt) nein('Tippe an, wer trinkt');
      trinkt(r, ids, menge(r)); if (!ids.length) r.ergebnis.text = 'Niemand gibt es zu. Glück gehabt!'; return;
    }
    if (a === 'weiter') {
      if (r.phase !== 'ergebnis' && !(r.phase === 'karte' && ['regel', 'wasserfall', 'ereignis', 'wasser', 'falle', 'werbung'].concat(EVENTS).includes(r.karte.art)) && !(r.phase === 'karte' && r.karte.art === 'item' && r.karte.auf)) nein('Hier fehlt noch etwas'); darf();
      if (r.phase === 'karte' && ['wasser', 'werbung'].includes(r.karte.art)) { r.karte = null; r.phase = 'wurf'; r.pause = false; return; }
      if (r.phase === 'karte' && EVENTS.includes(r.karte.art)) { eventLos(r); return; }
      if (r.phase === 'karte' && r.karte.art === 'falle' && falle(r)) return;
      if (r.ergebnis && r.ergebnis.slot && r.ergebnis.slot.topf) nein('Verteil erst deinen Gewinn');
      if (r.phase === 'ergebnis' && now - (r.seit || now) < WARTE) { const o = offene(r).filter(t => t.id !== id); if (o.length) nein(wer(r, o[0].id).name + ' überlegt noch'); }
      if (r.ergebnis && r.ergebnis.geschenk) { r.ergebnis = r.karte = null; r.phase = 'wurf'; return; }
      weiter(r, r.phase === 'karte' && r.karte.art === 'ereignis' ? ereignis(r) : false); return;
    }
    if (a === 'ueberspringen') { if (['lobby', 'ende'].includes(r.phase)) nein('Hier gibt es nichts zu überspringen'); if (!chef && !spaeter(r, now)) nein('Das geht erst, wenn 45 Sekunden nichts passiert ist'); r.zug = null; weiter(r); return; }
    nein('Unbekannte Aktion');
  }
  function sicht(r) {
    const { geheim, stapel, stimmen, letzte, ...o } = r;
    delete o.fallen; delete o.werbung; // versteckt bleibt versteckt
    if (!r.geraet) o.leute = r.leute.map(({ items, ...p }) => ({ ...p, taschen: (items || []).length })); // was genau drin ist, sieht nur jeder selbst
    return Object.assign({}, o, { gestimmt: Object.keys(stimmen) }); // wer gestimmt hat ja, für wen nein
  }
  const api = { MAX, MIN, STAPEL, FARBEN, ANZAHL, ORTE, TAXI, HOECHST, WALZE, ITEMS, RETTER, OHNEZIEL, EVENTS, WARTE, offene, TASCHE, neu, dazu, tun, sicht, brett, kennung, name, menge, setWuerfel: f => { wuerfel = f || zufall; } };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Regeln = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
