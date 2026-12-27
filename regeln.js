/* Reine Spielregeln: keine Anzeige, kein Netz. Läuft gleich im Handy, auf dem Server und im Test.
   r = Raum (mit Geheimnissen), sicht(r) = was alle sehen dürfen. */
(function (root) {
  'use strict';
  const MAX = 11, MIN = 2, STAPEL = ['mut', 'eher', 'kategorie', 'alle', 'regel'], FARBEN = STAPEL.concat('joker'),
    ANZAHL = { mut: 12, eher: 12, kategorie: 12, alle: 12, regel: 10, ereignis: 8 },
    ORTE = ['Eckkneipe', 'Karaokebar', 'Cocktailbar', 'Club', 'Späti'], TAXI = 3, ZUG_SEK = 42;
  const nein = t => { const e = new Error(t); e.user = true; throw e; };
  const zufall = n => { const a = new Uint32Array(1); globalThis.crypto.getRandomValues(a); return a[0] % n; };
  let wuerfel = zufall; // im Test austauschbar
  const kennung = n => { let s = ''; while (s.length < n) s += 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'[zufall(31)]; return s; };
  const name = s => String(s || '').replace(/[^\p{L}\p{N} ._-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 12);
  const mischen = n => { const a = [...Array(n).keys()]; for (let i = n - 1; i > 0; i--) { const j = wuerfel(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  const laenge = (leute, minuten, seiten) => Math.round(minuten * 60 / ZUG_SEK / leute * ((seiten + 1) / 2 + 0.85 + 0.13 * leute));
  const augen = (leute, minuten) => [6, 5, 4, 3].find(s => laenge(leute, minuten, s) <= 62) || 3; // wenige Leute: kleinerer Würfel, sonst ist man zu schnell da
  // Länge des Bretts so, dass die gewünschte Zeit ungefähr passt
  function brett(leute, minuten) {
    const seiten = augen(leute, minuten), n = Math.max(24, Math.min(60, laenge(leute, minuten, seiten))), f = Array(n).fill('karte');
    f[0] = 'start'; f[n - 1] = 'ziel';
    ORTE.forEach((o, i) => { f[Math.round((i + 1) * (n - 1) / (ORTE.length + 1))] = 'ort' + i; });
    const extra = ['ereignis', 'wasserfall', 'ereignis', 'becher'];
    for (let i = 3, k = 0; i < n - 1; i += 3) { const j = f[i] === 'karte' ? i : i + 1; if (f[j] === 'karte') f[j] = extra[k++ % extra.length]; }
    return f;
  }
  function neu(o) {
    o = o || {};
    return { code: kennung(4), phase: 'lobby', nr: 0, leute: [], geheim: {}, geraet: !!o.geraet, minuten: [30, 60, 90].includes(o.minuten) ? o.minuten : 60, schluck: [1, 2, 3].includes(o.schluck) ? o.schluck : 2,
      brett: null, dran: 0, zug: null, karte: null, stimmen: {}, ergebnis: null, regel: null, zuege: 0, stapel: {}, sieger: null };
  }
  const wer = (r, id) => r.leute.find(p => p.id === id);
  const ich = r => r.leute[r.dran];
  const spaeter = (r, now) => now - (r.seit || now) > 45000;
  const trinkt = (r, ids, n) => { r.ergebnis = { trinken: ids.map(id => ({ id, n })), text: '' }; r.phase = 'ergebnis'; };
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
    r.leute.push({ id, name: nm, figur: frei.includes(w) ? w : frei[0], ohne: !!o.ohne, fern: !!o.fern, feld: hinten, striche: 0 });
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
    if (warDran) { r.karte = r.ergebnis = null; r.stimmen = {}; r.phase = 'wurf'; } else if (r.phase === 'abstimmung') pruefen(r);
  }
  function start(r) {
    if (r.phase !== 'lobby') nein('Läuft schon');
    if (r.leute.length < MIN) nein('Ihr braucht mindestens ' + MIN + ' Leute');
    r.brett = brett(r.leute.length, r.minuten); r.augen = augen(r.leute.length, r.minuten); r.dran = wuerfel(r.leute.length); r.phase = 'wurf';
  }
  function ziehen(r, art) {
    if (art === 'becher' && (ich(r).fern || r.leute.filter(p => !p.fern).length < 2)) art = STAPEL[wuerfel(STAPEL.length)]; // wer woanders sitzt, kann nicht werfen
    let i = 0;
    if (ANZAHL[art]) { if (!(r.stapel[art] || []).length) r.stapel[art] = mischen(ANZAHL[art]); i = r.stapel[art].pop(); }
    r.karte = { art, i }; r.stimmen = {}; r.ergebnis = null;
    r.phase = (art === 'eher' || art === 'alle') && !r.geraet ? 'abstimmung' : 'karte';
    if (art === 'regel') r.regel = { i, von: ich(r).id };
  }
  function wurf(r, taxi) {
    const p = ich(r);
    if (taxi) { if (p.striche < 2) nein('Ein Taxi kostet 2 Striche'); strich(r, p, -2); }
    const zahl = 1 + wuerfel(r.augen || 6), farbe = FARBEN[wuerfel(6)], von = p.feld, ziel = r.brett.length - 1;
    p.feld = Math.min(ziel, von + zahl + (taxi ? TAXI : 0));
    r.zuege++;
    r.zug = { wer: p.id, zahl, farbe, von, nach: p.feld, taxi: !!taxi, partner: null };
    const f = r.brett[p.feld];
    if (f === 'ziel') { r.phase = 'ende'; r.sieger = p.id; r.karte = null; return; }
    // An jedem Ort gibt es für den, der hält, einen Strich
    if (f.startsWith('ort')) { strich(r, p, 1); r.zug.ort = +f.slice(3); }
    if (f === 'karte' || f.startsWith('ort')) { if (farbe === 'joker') r.phase = 'wahl'; else ziehen(r, farbe); } else ziehen(r, f);
  }
  function pruefen(r, zwang) {
    const da = r.leute.length, n = Object.keys(r.stimmen).length;
    if (n < da && !zwang) return;
    if (r.karte.art === 'alle') { trinkt(r, r.leute.filter(p => r.stimmen[p.id] === 'ja').map(p => p.id), r.schluck); if (!r.ergebnis.trinken.length) r.ergebnis.text = 'Niemand gibt es zu. Glück gehabt!'; return; }
    const z = {}; for (const k in r.stimmen) z[r.stimmen[k]] = (z[r.stimmen[k]] || 0) + 1;
    const top = Math.max(0, ...Object.values(z));
    trinkt(r, r.leute.filter(p => top && z[p.id] === top).map(p => p.id), r.schluck);
    r.ergebnis.zaehlung = z;
    if (!top) r.ergebnis.text = 'Keiner hat abgestimmt.';
  }
  function ereignis(r) {
    const p = ich(r), max = r.brett.length - 2, geh = (q, n) => { q.feld = Math.max(0, Math.min(max, q.feld + n)); }; // ins Ziel kommt man nur per Wurf
    let nochmal = false;
    switch (r.karte.i) {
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
  function weiter(r, nochmal) {
    r.karte = r.ergebnis = null; r.stimmen = {}; r.zug = r.zug && r.zug.partner ? r.zug : null; r.phase = 'wurf';
    if (!nochmal) r.dran = (r.dran + 1) % r.leute.length;
    if (r.zuege >= (r.wasserAb || 12)) { r.wasserAb = r.zuege + Math.max(10, r.leute.length * 2); r.karte = { art: 'wasser', i: 0 }; r.phase = 'karte'; r.pause = true; }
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
    if (a === 'nochmal') { if (r.phase !== 'ende') nein('Das Spiel läuft noch'); r.leute.forEach(q => { q.feld = 0; q.striche = 0; }); Object.assign(r, { phase: 'lobby', zug: null, karte: null, stimmen: {}, ergebnis: null, regel: null, zuege: 0, wasserAb: 0, sieger: null, pause: false, dran: 0 }); return; }
    if (a === 'stimme') {
      if (r.phase !== 'abstimmung') nein('Die Abstimmung ist schon vorbei');
      if (r.karte.art === 'alle' ? !['ja', 'nein'].includes(b.wen) : !wer(r, b.wen)) nein('Diese Wahl gibt es nicht');
      r.stimmen[id] = b.wen; pruefen(r); return;
    }
    if (a === 'auswerten') { if (r.phase !== 'abstimmung') nein('Die Abstimmung ist schon vorbei'); darf(); if (!Object.keys(r.stimmen).length && !spaeter(r, now)) nein('Es hat noch niemand abgestimmt'); pruefen(r, true); return; }
    if (a === 'wurf') { if (r.phase !== 'wurf') nein('Jetzt wird nicht gewürfelt'); darf(); wurf(r, b.taxi); return; }
    if (a === 'wahl') { if (r.phase !== 'wahl') nein('Jetzt gibt es nichts zu wählen'); darf(); if (!STAPEL.includes(b.art)) nein('Diesen Stapel gibt es nicht'); ziehen(r, b.art); return; }
    if (a === 'uhr') { if (r.phase !== 'karte' || !['kategorie', 'wasserfall'].includes(r.karte.art)) nein('Hier läuft keine Uhr'); darf(); r.karte.uhr = now + 10000; return; }
    if (a === 'geschafft' || a === 'trinke') {
      if (r.phase !== 'karte' || r.karte.art !== 'mut') nein('Das passt gerade nicht'); darf();
      if (a === 'geschafft') { strich(r, ich(r), 1); trinkt(r, [], 0); r.ergebnis.text = ich(r).name + ' hat es durchgezogen und bekommt einen Strich!'; } else trinkt(r, [ich(r).id], r.schluck);
      return;
    }
    if (a === 'verlierer') {
      const alleArt = r.geraet && r.karte && r.karte.art === 'alle';
      if (r.phase !== 'karte' || !(['kategorie', 'becher', 'eher'].includes(r.karte.art) || alleArt)) nein('Das passt gerade nicht'); darf();
      const ids = (Array.isArray(b.wen) ? b.wen : [b.wen]).filter((x, i, l) => wer(r, x) && l.indexOf(x) === i);
      if (!ids.length && !alleArt) nein('Tippe an, wer trinkt');
      trinkt(r, ids, r.schluck); if (!ids.length) r.ergebnis.text = 'Niemand gibt es zu. Glück gehabt!'; return;
    }
    if (a === 'weiter') {
      if (r.phase !== 'ergebnis' && !(r.phase === 'karte' && ['regel', 'wasserfall', 'ereignis', 'wasser'].includes(r.karte.art))) nein('Hier fehlt noch etwas'); darf();
      if (r.phase === 'karte' && r.karte.art === 'wasser') { r.karte = null; r.phase = 'wurf'; r.pause = false; return; }
      weiter(r, r.phase === 'karte' && r.karte.art === 'ereignis' ? ereignis(r) : false); return;
    }
    if (a === 'ueberspringen') { if (['lobby', 'ende'].includes(r.phase)) nein('Hier gibt es nichts zu überspringen'); if (!chef && !spaeter(r, now)) nein('Das geht erst, wenn 45 Sekunden nichts passiert ist'); r.zug = null; weiter(r); return; }
    nein('Unbekannte Aktion');
  }
  function sicht(r) {
    const { geheim, stapel, stimmen, letzte, ...o } = r;
    return Object.assign({}, o, { gestimmt: Object.keys(stimmen) }); // wer gestimmt hat ja, für wen nein
  }
  const api = { MAX, MIN, STAPEL, FARBEN, ANZAHL, ORTE, TAXI, neu, dazu, tun, sicht, brett, kennung, name, setWuerfel: f => { wuerfel = f || zufall; } };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Regeln = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
