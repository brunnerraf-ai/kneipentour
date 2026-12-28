/* Anzeige: macht aus der Sicht des Servers die Bildschirme. Rollen: handy (spielt mit), tv (zeigt nur), geraet (alles auf einem). */
(function () {
  'use strict';
  const R = Regeln, N = Netz, { K, ART, ITEM, ERLASS } = Karten, $ = (s, e) => (e || document).querySelector(s), app = $('#app'), warte = ms => new Promise(ok => setTimeout(ok, ms));
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const NUR_GERAET = !!window.NUR_GERAET;
  let ruhig = N.ich.ruhig != null ? N.ich.ruhig : matchMedia('(prefers-reduced-motion: reduce)').matches;
  const HOP = () => (ruhig ? 90 : 260); document.body.classList.toggle('ruhig', ruhig); FX.stellen({ ruhig, ton: N.ich.ton !== false }); Casino.stellen({ ruhig });
  let rolle = null, s = null, id = null, stimme = null, alt = null, spielt = false, brett = null, wahl = new Set(), items = [], itemWas = '', itemFuer = null, mapAn = false, kartenNr = -1, bild = '', letzte = '';

  const fig = (p, k, w) => Figuren.svg(p.figur, k, w), leute = () => s.leute, wer = i => s.leute.find(p => p.id === i), dran = () => s.leute[s.dran], ich = () => wer(id), chef = () => rolle === 'geraet' || (s.leute[0] && s.leute[0].id === id), binDran = () => rolle === 'geraet' || (rolle === 'handy' && dran() && dran().id === id);
  const schluck = (n, p) => (n === 1 ? '1 Schluck' : n + ' Schlucke') + (p && p.ohne ? ' Alkoholfreies' : '');
  const und = l => (l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' und ' + l[l.length - 1]);
  // Strichliste wie auf dem Bierdeckel
  const striche = n => { let o = '', x = 3; const z = Math.min(n, 15); for (let i = 1; i <= z; i++) { if (i % 5) { o += `M${x} 3v16`; x += 6; } else { o += `M${x - 27} 17L${x} 5`; x += 9; } } return n ? `<svg class="striche" viewBox="0 0 ${x + 2} 22" role="img" aria-label="${n} Striche"><path d="${o}"/></svg>` : ''; };
  const taste = (a, t, k, d) => `<button class="taste ${k || ''}" data-a="${a}" ${d || ''}>${t}</button>`;
  const link = () => location.origin + location.pathname + '?r=' + s.code;
  const wuerfelBild = n => `<svg viewBox="0 0 60 60"><rect x="3" y="3" width="54" height="54" rx="12" fill="#f3e6c8" stroke="#1b1a17" stroke-width="4"/>${({ 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] }[n]).map(i => `<circle cx="${16 + (i % 3) * 14}" cy="${16 + Math.floor(i / 3) * 14}" r="5" fill="#1b1a17"/>`).join('')}</svg>`;
  const farbBild = f => `<svg viewBox="0 0 60 60"><rect x="3" y="3" width="54" height="54" rx="12" fill="${FARBE[f]}" stroke="#f3e6c8" stroke-width="4"/>${f === 'joker' ? `<text x="30" y="41" text-anchor="middle" font-size="30" class="ortname">?</text>` : ''}</svg>`;

  function melden(t) { const m = $('#meldung'); m.textContent = t; m.classList.add('an'); clearTimeout(melden.t); melden.t = setTimeout(() => m.classList.remove('an'), 5000); }
  async function sicher(f, knopf) { if (knopf) knopf.disabled = true; try { return await f(); } catch (e) { if (!e.user) console.warn(e); melden(e.message || 'Das hat nicht geklappt'); } finally { if (knopf) knopf.disabled = false; } }

  // ---------- Startseite ----------
  function startseite(code) {
    regelOffen = null; fxKey = ''; tickerListe = []; tafelText = null; document.body.classList.remove('party');
    rolle = null; s = alt = null; brett = null; N.verlassen(); app.className = 'start';
    const weiter = N.ich.code && !NUR_GERAET ? `<button class="taste zart" data-s="zurueck">Zurück in Raum ${N.ich.code}</button>` : '';
    app.innerHTML = `<div class="titelbild">${Grafik.kulisse(Math.round(innerWidth * (innerWidth > 700 ? 1 : 1.300)), Math.round(innerHeight * .660 * (innerWidth > 700 ? 1 : 1.300)))}<div class="schild"><h1>Kneipen<br>tour</h1><p>Von Zuhause bis zum Döner um 4 Uhr früh</p></div><div class="parade">${[0, 2, 7, 1, 10].map((i, k) => Figuren.svg(i, 'fig', ['jubel', '', 'prost', '', 'jubel'][k])).join('')}</div></div><div class="wahl">
      ${NUR_GERAET ? '' : `${weiter}<form class="block" id="codeform"><label for="code">Raumcode vom Bildschirm</label><div class="reihe"><input id="code" maxlength="4" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="ABCD" value="${esc(code || '')}"><button class="taste haupt">Mitspielen</button></div><button type="button" class="nurtext" data-s="zuschauen">Dieses Gerät ist der Bildschirm (Tablet, Fernseher)</button></form>
      <button class="taste" data-s="neu">Neue Runde eröffnen</button>`}
      <button class="taste ${NUR_GERAET ? 'haupt' : ''}" data-s="geraet">${NUR_GERAET ? 'Losspielen' : 'Alles auf einem Gerät spielen'}</button>
      <button class="taste pink" data-s="film">So geht’s: kurzer Film</button>
      <button class="taste zart" data-s="karten">Alle Karten ansehen</button>
      <p class="klein">Ab 18. Kein Spiel ist es wert, dass es jemandem schlecht geht: Jeder darf jederzeit aussetzen oder alkoholfrei spielen. Danach fährt niemand mehr.</p>
      <details class="klein"><summary>Schriften und Technik</summary>Bowlby One und Familjen Grotesk (SIL Open Font License). QR-Code: Kazuhiko Arase (MIT). Figuren, Karten und Grafik: eigene.</details></div>`;
    const c = $('#code'); if (c) c.oninput = () => { c.value = c.value.toUpperCase().replace(/[^A-Z0-9]/g, ''); };
    const f = $('#codeform'); if (f) f.onsubmit = e => { e.preventDefault(); if (c.value.length < 4) return melden('Der Code hat 4 Zeichen'); sicher(() => rein(c.value, 'handy'), $('button', f)); };
    app.onclick = e => {
      const b = e.target.closest('[data-s]'); if (!b) return; const a = b.dataset.s;
      if (a === 'karten') return auf(uebersicht(), 'weit');
      if (a === 'film') return filmZeigen();
      if (a === 'neu') sicher(async () => { N.lokal = false; const x = await N.anfrage({ op: 'neu' }); await rein(x.sicht.code, Math.min(innerWidth, innerHeight) >= 600 ? 'tv' : 'handy'); }, b);
      if (a === 'zuschauen') { if (c.value.length < 4) return melden('Gib zuerst den Code ein, oder eröffne eine neue Runde'); sicher(() => rein(c.value, 'tv'), b); }
      if (a === 'zurueck') sicher(() => rein(N.ich.code, N.ich.rolle || 'handy'), b);
      if (a === 'geraet') sicher(async () => { N.lokal = true; let c = N.lokalerRaum(); if (!c) c = (await N.anfrage({ op: 'neu', geraet: true })).sicht.code; await rein(c, 'geraet'); }, b);
    };
  }
  async function rein(code, r) {
    N.lokal = r === 'geraet'; rolle = r; s = alt = null; kartenNr = -1; bild = ''; brett = null; app.onclick = klick; app.className = r; app.innerHTML = '<p class="laden">Einen Moment …</p>';
    N.betreten(code.toUpperCase());
    try { await N.holen(); } catch (e) { startseite(); throw e; }
    if (r !== 'geraet') { N.merken({ code: code.toUpperCase(), rolle: r }); history.replaceState(null, '', '?r=' + code.toUpperCase() + (r === 'tv' ? '&tv' : '')); }
    wach();
  }
  async function wach() { try { await navigator.wakeLock.request('screen'); } catch (e) {} }
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && rolle) wach(); });

  // Erklärfilm: einmal pro Gerät von selbst, danach über Startseite und Menü
  function filmZeigen() { return Casino.film(weisser(4, 0) + bunter('mut', 1)); }
  function filmEinmal(wo) { if (window.OHNE_FILM || ruhig || (N.ich.film || []).includes(wo)) return; N.merken({ film: [...(N.ich.film || []), wo] }); filmZeigen(); }

  // ---------- Neuer Stand ----------
  N.beiFunk = an => document.body.classList.toggle('offline', !an);
  N.beiWeg = t => { N.merken({ code: null }); history.replaceState(null, '', location.pathname); startseite(); melden(t); };
  N.beiNeu = x => {
    if (!rolle) return;
    s = x.sicht; id = x.id; stimme = x.stimme; items = x.items || [];
    if (!spielt) zeigen();
  };
  async function zeigen() {
    if (spielt) return; spielt = true;
    try {
      while (s && rolle) {
        const jetzt = s, wurf = alt && alt.code === jetzt.code && jetzt.zug && jetzt.zuege === alt.zuege + 1 && jetzt.phase !== 'wurf';
        if (jetzt.nr !== kartenNr) { wahl.clear(); gabe = {}; kartenNr = jetzt.nr; }
        if (alt) await Casino.frei(); // große Szene erst zu Ende zeigen
        if (!rolle) break;
        if (jetzt.zuege > 0 && Casino.filmLaeuft()) Casino.filmZu();
        if (wurf) await wurfZeigen(jetzt); 
        alt = jetzt; if (rolle) { malen(); effekt(jetzt); } if (s === jetzt) break;
      }
    } finally { spielt = false; }
  }
  // Welcher Effekt passt zum neuen Bild? Am Handy nur, was einen selbst betrifft, sonst wird es zu viel.
  let fxKey = '', fxZock = 0, fxZeit = 0, fxStreich = 0, fxErlass = false;
  let fxWer = new Set(), tickerListe = [], tafelText = null, dranVorher = '';
  const ticker = t => { if (t && tickerListe[0] !== t) { tickerListe.unshift(t); tickerListe.length = Math.min(3, tickerListe.length); const e = $('.ticker'); if (e) e.innerHTML = tickerHtml(); } };
  const tickerHtml = () => tickerListe.slice(0, 2).map(t => `<p>${esc(t)}</p>`).join('');
  // Nur großer Bildschirm: Auftritt für die Person, die jetzt dran ist
  function auftritt(j) { const p = j.leute[j.dran], f = $('#feld'); if (!f || !p) return; f.querySelectorAll('.auftritt').forEach(e => e.remove()); const e = document.createElement('div'); e.className = 'auftritt'; e.innerHTML = `${fig(p, 'fig', 'jubel')}<div><small>Jetzt dran</small><b>${esc(p.name)}</b></div>`; f.append(e); setTimeout(() => e.remove(), 3800); const o = brett && brett.wo(j, p.id); if (o) FX.sterne(...o); }
  function streichZeigen(j, st) {
    const v = wer(st.von), w = st.wen && wer(st.wen), mit = st.mit && wer(st.mit); if (!v) return; const x = ITEM[st.was], n = gutText(st.n);
    if (st.wen === id || st.mit === id) FX.summen([200, 80, 200]);
    const titel = { schild: 'Geblockt!', umleitung: 'Umleitung!', kumpel: 'Mitgehangen!', banane: 'Ausgerutscht!', klaue: 'Geklaut!', doppel: 'Doppelwürfel!', spiegel: 'Zurück an dich!', halbe: 'Halbiert!', flasche: 'Flasche!', amor: 'Brüderschaft!', tausch: 'Getauscht!', scooter: 'Wrumm!' }[st.was], text = { schild: `${v.name} trinkt nichts`, umleitung: w ? `${w.name} trinkt ${n} für ${v.name}` : '', kumpel: w ? `${w.name} trinkt ${n} mit` : '', banane: w ? (st.n ? `${w.name} rutscht ${st.n === 1 ? '1 Feld' : st.n + ' Felder'} zurück` : `${w.name} steht noch ganz am Anfang`) : '', klaue: w ? `${v.name} greift ${w.name} in die Tasche${st.n ? ': ' + (st.n === 1 ? '1 Strich' : st.n + ' Striche') : ''}` : '', doppel: `${v.name} würfelt gleich doppelt`, spiegel: w ? `${w.name} trinkt ${n} für ${v.name}` : '', halbe: st.n ? `${v.name} trinkt nur noch ${n}` : `Für ${v.name} bleibt nichts übrig`, flasche: w ? `Die Flasche zeigt auf ${w.name}: ${n}` : '', amor: w && mit ? `${w.name} und ${mit.name} trinken je ${n}` : '', tausch: w ? `${v.name} und ${w.name} tauschen die Plätze` : '', scooter: `${v.name} düst ${st.n === 1 ? '1 Feld' : st.n + ' Felder'} vor` }[st.was];
    ticker(text);
    Casino.itemSzene({ was: st.was, von: v, wen: w, mit, n: st.n, titel, text }).then(() => {
      if (!brett || !s) return; const a = brett.wo(j, v.id), b = w && brett.wo(j, w.id);
      if (w && st.was === 'banane') { const e = brett.el.querySelector(`[data-id="${w.id}"]`); if (e) { e.classList.add('rutscht'); setTimeout(() => e.classList.remove('rutscht'), 1300); } }
      if (a && b) st.was === 'klaue' ? FX.komet(...b, ...a, ['#a07be0', '#ffd24a', '#fff8e6']) : FX.komet(...a, ...b, st.was === 'banane' ? ['#ffd93b', '#fff8e6'] : null);
    });
  }
  let regelOffen = null;
  function effekt(j) {
    const gross = rolle !== 'handy', e = j.ergebnis, a = j.karte && j.karte.art, key = [j.code, j.zuege, j.phase, j.phase === 'wurf' ? j.dran : '', a, j.karte && j.karte.auf, !!(e && e.geschenk), !!(e && e.gewinn)].join(), zk = e ? e.trinken.filter(t => t.zock).length : 0, meins = e && e.trinken.find(t => t.id === id);
    document.body.classList.toggle('party', !!j.happy && j.phase !== 'ende'); document.body.classList.toggle('dunkel', !!j.strom && j.phase !== 'ende');
    const st = j.streich; if (st && st.nr !== fxStreich) { const alt1 = fxStreich; fxStreich = st.nr; if ((alt1 || fxKey) && (gross || st.von === id || st.wen === id || st.mit === id)) streichZeigen(j, st); } else if (!st) fxStreich = 0;
    if (j.karte && j.karte.art === 'regel') regelOffen = { t: kartentext(j.karte), von: j.karte.von };
    else if (regelOffen) { const o = regelOffen; regelOffen = null; if (j.phase !== 'ende' && j.regel) Casino.regel(o.t, o.von, gutText(R.menge(j)), gross ? 7000 : 5500); }
    if (!!j.erlass !== fxErlass) { fxErlass = !!j.erlass; if (fxErlass && fxKey) { FX.konfetti(); FX.ton('fanfare'); } }
    if (key === fxKey) { if (zk > fxZock) { const t = e.trinken.filter(t => t.zock).find(t => gross || t.id === id); if (t) { const w = gross ? e.trinken.find(q => q.zock && !fxWer.has(q.id)) || t : t, g = w.zock === 'gewonnen', q = wer(w.id); e.trinken.forEach(q => q.zock && fxWer.add(q.id)); if (q) Casino.muenze(q.name, q.figur, g, w.war, w.n); setTimeout(() => FX.summen(g ? [40, 40, 40, 40, 120] : 400), 2500); } } fxZock = zk; return; }
    const erstes = !fxKey; fxKey = key; fxZock = zk; fxWer = new Set(); mapAn = false; app.classList.remove('map'); clearTimeout(fxZeit); if (erstes && j.phase !== 'ende') return;
    if (gross && brett && j.phase === 'wurf' && dranVorher !== j.dran + j.code + j.zuege) { dranVorher = j.dran + j.code + j.zuege; auftritt(j); if (j.zuege && j.zuege % 5 === 0) { const t = $('.tafel'); if (t) t.classList.add('erinnern'); } }
    if (j.phase === 'wurf' && binDran() && !gross) { FX.summen([80, 60, 80]); FX.ton('gong'); }
    if (j.phase === 'ende') { FX.feuerwerk(gross ? 12 : 5); FX.konfetti(); FX.ton('fanfare'); return; }
    if (e && e.slot) {
      FX.ton('walze');
      fxZeit = setTimeout(() => { const zu1 = !gross && !binDran() && !meins; const w = e.slot.w, drei = w[0] === w[1] && w[1] === w[2]; if (zu1) { FX.ton(drei ? 'jackpot' : e.trinken.length ? 'pech' : 'gut'); return; } if (drei) { FX.leuchten(); FX.summen([60, 40, 60, 40, 60, 40, 300]); Casino.gewinn({ doener: 'Jackpot!', bier: 'Freibier!', wasser: 'Wasser!', breze: 'Brezen!', stern: 'Sterne!' }[w[0]], e.text); } else if (!e.trinken.length) { FX.brunnen(); FX.ton('gut'); } else { FX.summen(300); Casino.verlust('Niete!', 'Der Automat gewinnt', 3800); } }, ruhig ? 0 : spannend(e.slot) ? 4300 : 2400); if (spannend(e.slot) && !ruhig) setTimeout(() => FX.ton('wirbel'), 1900); return;
    }
    if (e) { if (e.trinken.length) { if (gross) { ticker(und(e.trinken.filter(t => t.n).map(t => (wer(t.id) || {}).name + ' ' + gutText(t.n)))); if (brett) e.trinken.forEach((t, i) => { const o = brett.wo(j, t.id); if (o) FX.komet(innerWidth * .4, innerHeight * .5, ...o, null, 1.300 + i * .250); }); } if (gross || meins) { FX.schaum(); FX.blasen(); FX.ton('prost'); FX.summen(meins ? 250 : 0); } } else if (gross || binDran()) { FX.konfetti(); FX.ton('gut'); } return; }
    if (j.phase !== 'karte' && j.phase !== 'abstimmung') return;
    // Werbepause läuft überall gleichzeitig. Ton nur am großen Bildschirm, bei wem gerade dran ist und bei Leuten, die online dabei sind, sonst hallt es
    if (a === 'werbung') { const zug = j.zuege; Casino.werbung(gross || binDran() || !!(ich() && ich().fern)).then(() => { if (s && binDran() && s.zuege === zug && s.phase === 'karte' && s.karte.art === 'werbung') N.tun(Object.assign({ stand: s.nr, a: 'weiter' }, rolle === 'geraet' ? { fuer: dran().id } : {})).catch(() => {}); }); return; }
    if (!gross && !binDran() && !R.EVENTS.includes(a)) { if (a === 'alle' || a === 'wasserfall') FX.ton('rad'); return; } // das Glücksrad hören alle
    ({ mut: () => { FX.feuer(); FX.ton('feuer'); }, ereignis: () => { FX.leuchten(); FX.wackeln(); FX.ton('blitz'); }, wasser: () => { FX.regen(); FX.ton('regen'); }, regel: () => { FX.wackeln(); FX.ton('stempel'); }, falle: () => { if (j.karte.i === 4) { FX.konfetti(); FX.ton('gut'); } else { FX.wackeln(); FX.ton('rutsch'); FX.summen([60, 40, 200]); } }, strom: () => { FX.leuchten(); FX.ton('blitz'); }, razzia: () => { FX.wackeln(); FX.ton('hupe'); }, kisten: () => { FX.brunnen(); FX.ton('fanfare'); }, liebe: () => { FX.sterne(innerWidth / 2, innerHeight * .3); FX.ton('fanfare'); }, happy: () => { FX.konfetti(); FX.korken(40); FX.ton('party'); }, slot: () => { FX.brunnen(); FX.ton('gut'); }, alle: () => FX.ton('rad'), wasserfall: () => { FX.ton('rad'); setTimeout(() => FX.bierregen(), 3100); }, item: () => { FX.sterne(innerWidth / 2, innerHeight * .4); FX.ton('gut'); } }[a] || (() => { FX.sterne(innerWidth / 2, innerHeight * .3); FX.ton('wusch'); }))();
  }
  // Echter 3D-Würfel: dreht sich auf die richtige Seite
  const LAGE = [[0, 0], [0, 180], [0, -90], [0, 90], [-90, 0], [90, 0]];
  function kubus(seiten, ziel, k) {
    const [x, y] = LAGE[ziel], q = 1 + (k % 2);
    return `<div class="platz" style="--k:${k}"><div class="kubus" style="--x:${x + 360 * (q + 1)}deg;--y:${y + 360 * (3 - q)}deg">${seiten.map((h, i) => `<div class="s s${i}">${h}</div>`).join('')}</div></div>`;
  }
  const weisser = (n, k) => kubus([1, 2, 3, 4, 1, 2].map(wuerfelBild), n - 1, k), bunter = (f, k) => kubus(R.FARBEN.map(farbBild), R.FARBEN.indexOf(f), k);
  function banner(t, u) { const f = $('#feld'); if (!f) return; const b = document.createElement('div'); b.className = 'banner'; b.innerHTML = `<b style="--l:${Math.max(8, t.length)}">${esc(t)}</b><span>${esc(u)}</span>`; f.append(b); setTimeout(() => b.remove(), 3500); }
  async function wurfZeigen(j) {
    const z = j.zug, p = j.leute.find(q => q.id === z.wer); if (!p) return;
    const w = $('#wuerfel'); if (!w) return;
    const k = $('#karte'); if (k) k.classList.remove('an');
    if (brett) { const pos = {}; pos[p.id] = z.von; brett.setzen({ ...j }, pos); }
    const eins = z.zahl - (z.zwei || 0), art = j.brett[z.nach], bunt = art === 'karte' || art.startsWith('ort');
    w.innerHTML = `<div class="wurf"><p>${fig(p, 'mittel', 'jubel')}${esc(p.name)}${z.taxi ? ' nimmt ein Taxi' : ' würfelt'}</p><div class="paar ${z.zwei ? 'drei' : ''}">${weisser(eins, 0)}${z.zwei ? weisser(z.zwei, 1) : ''}${bunter(z.farbe, 2)}</div><b class="nachher">${z.zahl}${z.taxi ? ' + ' + R.TAXI : ''} vor${bunt ? `<em style="--f:${FARBE[z.farbe]}">${ART[z.farbe].name}</em>` : ''}</b></div>`;
    const hier = rolle !== 'handy' || p.id === id; if (z.taxi && hier) FX.taxi(); else if (z.taxi) FX.ton('hupe'); FX.ton('wuerfel');
    w.classList.add('an'); await warte(ruhig ? 300 : 1450); if (w.firstChild) w.firstChild.classList.add('da'); await warte(ruhig ? 1200 : 1900); w.classList.remove('an');
    if (brett) await brett.laufen(j, p.id, z.von, z.nach, HOP(), (da, [bx, by]) => { const f = $('#brett').getBoundingClientRect(); FX.staub(f.left + bx, f.top + by); if (da) FX.sterne(f.left + bx, f.top + by); if (hier) FX.ton(da ? 'landen' : 'hop'); }); else await warte((z.nach - z.von) * HOP());
    if (rolle !== 'handy' && j.phase !== 'ende' && j.zuege > 3 && alt) { const v = Math.max(...alt.leute.filter(q => q.id !== p.id).map(q => q.feld)); if (z.von <= v && z.nach > v) { banner('Neue Führung!', p.name + ' liegt jetzt vorn'); FX.konfetti(); FX.ton('gut'); ticker(p.name + ' geht in Führung'); await warte(3500); } }
    if (z.ort != null) { if (brett) { banner(R.ORTE[z.ort], p.name + ' bekommt einen Strich'); if (hier) FX.ton('gut'); } await warte(3500); }
    else if (brett && j.phase !== 'ende' && j.zuege % 3 === 1) { const l = Karten.RUF[z.taxi ? 'taxi' : z.zahl === 1 ? 'kurz' : z.zahl > 3 ? 'weit' : 'normal']; brett.rufen(z.nach, l[(j.zuege * 7 + z.zahl) % l.length]); await warte(ruhig ? 1200 : 2600); }
    else await warte(300);
  }

  // ---------- Karte ----------
  const nieText = t => { const x = t.slice(2); return x.startsWith('bin ') ? 'Ich bin noch nie ' + x.slice(4) : x.startsWith('mich ') ? 'Ich hab mich noch nie ' + x.slice(5) : 'Ich hab noch nie ' + x; };
  const kartentext = (c = s.karte) => { const t = K[c.art] && K[c.art][c.i]; if (c.art === 'wasserfall') return c.g != null ? 'Wasserfall für alle, ' + K.alle[c.g] : ''; if (c.art === 'razzia') return wer(c.a) ? wer(c.a).name + ' liegt vorn und wird kontrolliert: 4 Felder zurück!' : ''; if (c.art === 'liebe') return wer(c.a) && wer(c.b) ? wer(c.a).name + ' und ' + wer(c.b).name + ' sind eine Runde lang ein Paar.' : ''; if (c.art === 'nie') return nieText(t); return c.text ? c.text : c.art === 'alle' ? 'Alle, ' + t : c.art === 'eher' ? 'Wer von euch ' + t.replace('… ', '') : t; };
  function karte() {
    const c = s.karte; if (!c) return ''; if (c.art === 'item' && c.auf) return kisteAuf(c); const radAn = c.art === 'alle' || (c.art === 'wasserfall' && c.g != null), a = ART[c.art], t = kartentext(), gross = ['wasserfall', 'becher', 'wasser', 'slot', 'item', 'razzia', 'liebe', 'falle', 'werbung', ...R.EVENTS].includes(c.art);
    return `<div class="deckel neu ${radAn ? 'mitrad' : ''}" style="--f:${FARBE[c.art] || ({ wasser: '#2f86d6', wasserfall: '#2f86d6', becher: '#e4472f', happy: '#d6336c', slot: '#d6336c', item: '#8a5cd6', falle: '#5b6b78', strom: '#2b2350', razzia: '#2f6bd6', kisten: '#8a5cd6', liebe: '#d6336c', werbung: '#17a2a2' }[c.art] || '#c4662a')}"><div class="kopf ${c.art === 'regel' ? 'dunkel' : ''}">${c.art === 'falle' && c.i === 4 ? 'Schatz!' : a.name}</div><div class="bildfeld">${radAn ? Casino.rad(c.art === 'alle' ? c.i : c.g) : Grafik.bild(c.art === 'falle' && c.i === 4 ? 'item' : c.art)}</div><div class="text ${gross ? 'lang' : ''}">${esc(t || a.kurz)}</div>${t && !(c.art === 'falle' && c.i === 4) ? `<div class="kurz">${c.von ? 'Ausgedacht von ' + esc(c.von) + '. ' : ''}${a.kurz}</div>` : ''}${strafe(c)}</div>`;
  }
  function kisteAuf(c) {
    const p = dran(), zeig = c.was && (rolle === 'geraet' || p.id === id);
    return `<div class="deckel neu" style="--f:#8a5cd6"><div class="kopf">${zeig ? ITEM[c.was].name : c.was ? 'Eingesackt!' : 'Tasche voll'}</div><div class="bildfeld auf">${zeig ? Grafik.item(c.was, 'itemgross') : fig(p, 'mittel', 'jubel')}</div><div class="text lang">${zeig ? ITEM[c.was].lang : c.was ? esc(p.name) + ' hat ein geheimes Item in der Tasche.' : esc(p.name) + ' hat schon 3 Items und bekommt dafür 2 Striche.'}</div></div>`;
  }
  // Steht auf jeder Karte: wer trinkt und wie viel
  const glaeser = n => `<span class="glaeser">${Array.from({ length: n }, () => Grafik.symbol('bier')).join('')}</span>`;
  function strafe(c) {
    const n = R.menge(s), w = { mut: 'Kneifen kostet', eher: 'Die meisten Stimmen:', kategorie: 'Wer verliert, trinkt', alle: 'Wer dazugehört, trinkt', nie: 'Wer schon mal hat, trinkt', becher: 'Wer Letzter ist, trinkt', regel: 'Wer sie bricht, trinkt' }[c.art];
    if (c.art === 'slot') return `<div class="strafe"><b>Niete: 1 Schluck</b>${glaeser(1)}</div>`;
    return w ? `<div class="strafe"><b>${w} ${gutText(n)}</b>${glaeser(n)}</div>` : '';
  }
  // Gewinn am Automaten verteilen: jedes Tippen ein Schluck
  let gabe = {};
  const gabeSumme = () => Object.values(gabe).reduce((x, y) => x + y, 0);
  function verteiler() {
    const topf = s.ergebnis.slot.topf, rest = topf - gabeSumme();
    return `<p class="frage gross2">${rest ? `Noch ${gutText(rest)} zu vergeben. Tippe, wer trinkt!` : 'Alles vergeben!'}</p><div class="personen">${s.leute.filter(p => p !== dran()).map(p => `<button data-a="geben" data-wen="${p.id}" class="person ${gabe[p.id] ? 'gewaehlt' : ''}">${fig(p)}<span>${esc(p.name)}</span>${gabe[p.id] ? `<em class="anzahl">${gabe[p.id]}</em>` : ''}</button>`).join('')}</div>${taste('verteilen', rest ? 'Erst alle ' + topf + ' vergeben' : 'Prost! Raus damit', 'haupt', rest ? 'disabled' : '')}${gabeSumme() ? taste('gabeweg', 'Noch mal neu', 'zart klein1') : ''}`;
  }
  const personen = (l, a, mehr) => `<div class="personen">${l.map(p => `<button data-a="${a}" data-wen="${p.id}" class="person ${wahl.has(p.id) || (a === 'stimme' && stimme === p.id) ? 'gewaehlt' : ''}">${fig(p)}<span>${esc(p.name)}</span></button>`).join('')}</div>`;
  function ergebnis() {
    const e = s.ergebnis, sl = e.slot, prost = e.trinken.some(t => t.n) || e.trinken.length, zk = t => t.n && !t.zock && rolle === 'geraet' ? taste('retten', 'Retten oder zocken', 'mini', `data-wen="${t.id}"`) : '', extra = t => (t.item === 'schild' ? 'Geblockt!' : t.item === 'umleitung' ? 'Umgeleitet an ' + esc(t.auf) : t.item === 'spiegel' ? 'Gespiegelt auf ' + esc(t.auf) : t.item === 'flasche' ? 'Flasche trifft ' + esc(t.auf) : t.item === 'halbe' ? 'Halbiert' : t.item === 'kumpel' ? 'Zieht ' + esc(t.auf) + ' mit' : t.via ? 'Dank ' + esc(t.via) : ''), l = e.trinken.map(t => ({ ...t, p: wer(t.id) })).filter(t => t.p), z = e.zaehlung;
    const balken = z ? `<div class="balken">${s.leute.filter(p => z[p.id]).sort((a, b) => z[b.id] - z[a.id]).slice(0, 6).map(p => `<div>${fig(p)}<span>${esc(p.name)}</span><i style="--n:${z[p.id] / s.leute.length}"></i><b>${z[p.id]}</b></div>`).join('')}</div>` : '';
    return `<div class="deckel erg neu" style="--f:${sl ? '#d6336c' : l.length ? '#e4472f' : '#35a058'}"><div class="kopf">${sl ? 'Spielautomat' + (sl.risiko ? ', Risiko' : '') : l.length ? 'Prost!' : 'Trocken geblieben'}</div>${sl ? walzen(sl) : l.length ? '' : `<div class="bildfeld jub">${fig(dran(), 'mittel', 'jubel')}</div>`}${l.length ? `<div class="trinker">${l.map((t, i) => `<div style="--i:${i}">${fig(t.p, 'fig', i % 3 === 2 ? 'schwips' : 'prost')}<b>${esc(t.p.name)}</b>${t.n ? `<span>trinkt</span><strong class="menge">${schluck(t.n, t.p)}</strong>${glaeser(t.n)}` : '<strong class="menge nix">trinkt nichts</strong>'}${t.zock ? `<em class="zock ${t.zock}">${t.zock === 'gewonnen' ? 'Gerettet! ' + t.war + ' zum Verteilen' : 'Verzockt!'}</em>` : ''}${extra(t) ? `<em class="zock info">${extra(t)}</em>` : ''}${t.n && !s.geraet ? `<em class="zock ${t.ok ? 'gewonnen' : 'denkt'}">${t.ok ? 'Getrunken' : 'Überlegt noch …'}</em>` : ''}${zk(t)}</div>`).join('')}</div>${e.geschenk || e.gewinn ? `<div class="kurz">${esc(e.text)}</div>` : ''}` : `<div class="text lang">${esc(e.text)}</div>`}${balken}</div>`;
  }
  const spannend = sl => sl.w[0] === sl.w[1];
  const walzen = sl => `<div class="bandit ${spannend(sl) ? 'spannung' : ''}"><i class="birnen"></i><div class="walzen">${sl.w.map((x, i) => `<div class="fensterchen"><div class="walze" style="--w:${i}">${[...R.WALZE, ...R.WALZE, ...R.WALZE].map(y => Grafik.symbol(y)).join('')}${Grafik.symbol(x)}</div></div>`).join('')}</div><i class="hebel"></i></div>`;
  // Knöpfe für die Person, die dran ist
  function knoepfe() {
    const p = s.phase, c = s.karte, a = c && c.art;
    if (p === 'wahl') return `<p class="frage">Welcher Stapel?</p><div class="stapel">${R.STAPEL.map(x => taste('wahl', ART[x].name, 'farbe ' + (x === 'regel' ? 'dunkel' : ''), `data-art="${x}" style="--f:${FARBE[x]}"`)).join('')}</div>`;
    if (p === 'ergebnis' && s.ergebnis.slot && s.ergebnis.slot.topf) return `<div class="spaeter lang1 voll">${verteiler()}</div>`;
    const o = p === 'ergebnis' ? R.offene(s).filter(t => t.id !== id) : [];
    if (o.length) return `<div id="warteauf" class="voll">${warteHtml(o)}</div>`;
    if (p === 'ergebnis') return `<div class="${s.ergebnis.slot ? 'spaeter' + (spannend(s.ergebnis.slot) ? ' lang1' : '') : ''} voll">${taste('weiter', 'Weiter', 'haupt')}</div>`;
    if (a === 'item') return c.auf ? taste('weiter', c.was ? 'Einstecken' : 'Weiter', 'haupt') : taste('oeffnen', 'Kiste öffnen', 'haupt riesig');
    if (a === 'slot') return taste('ziehen', 'Hebel ziehen', 'haupt riesig') + taste('risiko', 'Erhöhen: 3 Striche extra oder doppelte Strafe');
    if (a === 'regel') return taste('weiter', 'Regel gilt', 'haupt') + taste('regeltippen', 'Lieber selbst eine ausdenken', 'zart');
    if (p === 'abstimmung') return s.gestimmt.length ? taste('auswerten', 'Jetzt auswerten', 'zart') : '';
    if (p !== 'karte') return '';
    if (a === 'mut') return taste('geschafft', 'Geschafft, 1 Strich', 'haupt') + taste('trinke', 'Lieber trinken: ' + schluck(R.menge(s), dran()));
    if (['kategorie', 'becher'].includes(a) || (s.geraet && ['eher', 'alle', 'nie'].includes(a))) {
      const l = a === 'becher' ? s.leute.filter(q => !q.fern) : s.leute;
      return `<p class="frage">${a === 'eher' ? 'Auf drei zeigen alle auf jemanden. Wer trinkt?' : a === 'nie' ? 'Wer hat es schon getan?' : a === 'alle' ? 'Auf wen passt das?' : a === 'becher' ? 'Wer hat als Letztes getroffen?' : 'Wer hat verloren?'}</p>${personen(l, 'waehlen')}${taste('verlierer', wahl.size ? und([...wahl].map(i => esc(wer(i).name))) + (wahl.size > 1 ? ' trinken' : ' trinkt') : ['alle', 'nie'].includes(a) ? 'Niemanden' : 'Antippen, wer trinkt', 'haupt', wahl.size || ['alle', 'nie'].includes(a) ? '' : 'disabled')}`;
    }
    return taste('weiter', a === 'ereignis' ? 'Alles klar' : a === 'regel' ? 'Regel gilt' : a === 'werbung' ? 'Weiter spielen' : a === 'happy' ? 'Her mit den Würfeln' : a === 'falle' ? (c.i === 4 ? 'Her damit' : 'So ein Mist') : a === 'kisten' ? 'Kiste schnappen' : 'Weiter', 'haupt');
  }
  const gutText = n => (n === 1 ? '1 Schluck' : n + ' Schlucke');
  const warteHtml = o => (N.jetzt() - s.seit >= R.WARTE ? taste('weiter', 'Trotzdem weiter', 'zart') : `<p class="frage wartet">${esc(und(o.map(t => wer(t.id).name)))} ${o.length > 1 ? 'überlegen' : 'überlegt'} noch …</p>`);
  const wurfKnopf = () => schenkKnopf() + taste('wurf', s.happy ? 'Doppelt würfeln' : 'Würfeln', 'haupt riesig') + (dran().striche >= 2 ? taste('taxi', `Taxi rufen: ${R.TAXI} Felder extra für 2 Striche`, 'gelb') : '');

  const schenkKnopf = () => (dran().gut && !s.geschenkt ? taste('schenkwahl', gutText(Math.min(4, dran().gut)) + ' verteilen', 'pink') : '');
  const taschen = p => { const n = p.items ? p.items.length : p.taschen; return n ? `<span class="gut lila" title="Items"><svg class="sym" viewBox="0 0 24 24"><path d="M4 9h16l-1 12H5zM8 9q0-6 4-6t4 6" fill="none" stroke="#fff" stroke-width="2.500" stroke-linejoin="round"/></svg>${n}</span>` : ''; };
  const konto = p => (p.gut ? `<span class="gut" title="Schlucke zum Verteilen">${Grafik.symbol('bier')}${p.gut}</span>` : '');

  // ---------- Bildschirme ----------
  function malen() {
    if (!s) return;
    if (rolle === 'handy' && !ich()) return beitreten();
    if (s.phase === 'lobby') { brett = null; if (rolle === 'handy') filmEinmal('handy'); return lobby(); }
    if (rolle !== 'handy' && s.zuege === 0 && s.phase === 'wurf') filmEinmal(rolle);
    return tisch();
  }
  // Nur neu bauen, wenn sich etwas geändert hat, damit Eingaben und Bilder stehen bleiben
  const kartenKey = () => [s.zuege, s.phase === 'abstimmung' ? 'karte' : s.phase, s.karte && s.karte.art, s.karte && s.karte.i, !!(s.ergebnis && s.ergebnis.geschenk), !!(s.ergebnis && s.ergebnis.gewinn)].join();
  function setze(html) { if (html === bild) return false; bild = html; const neu = kartenKey(); app.classList.toggle('still', setze.k === neu); setze.k = neu; app.innerHTML = html; return true; }

  const schalter = (n, t, an) => `<label class="schalter"><input type="checkbox" name="${n}" ${an ? 'checked' : ''}><span>${t}</span></label>`;
  function personForm(knopf) {
    const frei = Figuren.F.map((_, i) => i).filter(i => !s.leute.some(p => p.figur === i)), w = frei.includes(N.ich.figur) && rolle === 'handy' ? N.ich.figur : frei[0];
    return `<form id="neuer" class="block"><label for="name">Name</label><input id="name" maxlength="12" autocomplete="off" value="${rolle === 'handy' ? esc(N.ich.name || '') : ''}"><fieldset class="figuren"><legend>Figur</legend>${frei.map(i => `<label><input type="radio" name="figur" value="${i}" ${i === w ? 'checked' : ''}><span>${Figuren.svg(i)}</span><small>${Figuren.F[i].name}</small></label>`).join('')}</fieldset>${schalter('ohne', 'Ich spiele alkoholfrei')}${rolle === 'handy' ? schalter('fern', 'Ich bin nicht vor Ort, sondern online dabei') : ''}<button class="taste haupt">${knopf}</button></form>`;
  }
  function formAn() {
    const f = $('#neuer'); if (!f) return;
    f.onsubmit = e => { e.preventDefault(); const o = { op: 'dazu', name: f.name.value !== undefined && $('#name').value.trim(), figur: +(f.elements.figur.value || 0), ohne: f.elements.ohne.checked, fern: !!(f.elements.fern && f.elements.fern.checked) };
      if (rolle === 'geraet') o.token = R.kennung(20); else N.merken({ name: o.name, figur: o.figur });
      sicher(() => N.anfrage(o), $('button', f)).then(() => { if (rolle === 'geraet' && $('#name')) $('#name').focus({ preventScroll: true }); }); };
  }
  function beitreten() {
    app.className = 'handy form'; const k = s.leute.map(p => p.figur).join();
    if ($('#neuer') && beitreten.k === k) return; beitreten.k = k;
    const w = $('#name') && $('#name').value; if (w != null) N.ich.name = w; bild = '';
    app.innerHTML = `<header><b>Raum ${s.code}</b><span>${s.leute.length} von ${R.MAX} dabei</span></header>${s.leute.length >= R.MAX ? '<p class="frage">Der Raum ist voll. Du kannst auf dem Bildschirm zuschauen.</p>' : personForm('Dabei sein')}${taste('heim', 'Zurück', 'zart')}`; formAn();
  }
  const gruppe = (a, l, w) => `<div class="gruppe">${l.map(([v, t]) => `<button data-a="${a}" data-v="${v}" class="${v === w ? 'gewaehlt' : ''}">${t}</button>`).join('')}</div>`;
  const einstellungen = () => `<div class="block"><label>Wie lange wollt ihr spielen?</label>${gruppe('minuten', [[30, '30 min'], [60, '1 Stunde'], [90, '1½ Std.']], s.minuten)}<label>Wie viel pro Strafe?</label>${gruppe('schluck', [[1, '1 Schluck'], [2, '2 Schlucke'], [3, '3 Schlucke']], s.schluck)}<label>Eigene Hausregeln</label>${taste('eigene', s.eigene && s.eigene.length ? s.eigene.length + ' eigene, ändern' : 'Eigene Regeln ausdenken')}</div>`;
  const runde = (l, weg) => `<div class="runde">${l.map(p => `<div class="gast">${fig(p, 'fig', rolle === 'tv' ? 'prost' : '')}<span>${esc(p.name)}</span>${p.ohne ? '<small>alkoholfrei</small>' : p.fern ? '<small>online</small>' : ''}${weg && (rolle === 'geraet' || p.id !== id) ? `<button class="x" data-a="raus" data-wen="${p.id}" aria-label="${esc(p.name)} entfernen">×</button>` : ''}</div>`).join('')}</div>`;
  function qr() { const q = qrcode(0, 'M'); q.addData(link()); q.make(); return q.createSvgTag({ cellSize: 4, margin: 8, scalable: true }); }
  function lobby() {
    const l = s.leute, genug = l.length >= R.MIN;
    if (rolle === 'tv') { app.className = 'tv lobby'; setze(`${Grafik.kulisse(1600, 900, 'leer')}<section class="tuer"><h1>Kneipen<br>tour</h1><div class="qr">${qr()}</div><p>Mit der Handykamera scannen oder Code eingeben</p><strong class="code">${s.code}</strong></section><section class="gaeste"><h2>${l.length ? l.length + ' von ' + R.MAX + ' am Tresen' : 'Der Tresen ist noch leer'}</h2><div class="tresen">${runde(l)}</div><p class="hinweis">${genug ? esc(l[0].name) + ' startet das Spiel am Handy.' : 'Wer zuerst reinkommt, stellt die Runde ein und startet.'}</p></section><button class="ecke" data-a="voll">Vollbild und Ton</button>`); return; }
    if (rolle === 'geraet') {
      app.className = 'handy form'; const w = $('#name') ? $('#name').value : '';
      if (setze(`<header><b>Wer ist dabei?</b><span>${l.length} von ${R.MAX}</span></header>${runde(l, true)}${l.length < R.MAX ? personForm('Hinzufügen') : ''}${einstellungen()}${taste('start', genug ? 'Losziehen' : 'Mindestens 2 Leute eintragen', 'haupt riesig', genug ? '' : 'disabled')}${taste('heim', 'Zurück', 'zart')}`)) { formAn(); if (w && $('#name') && !l.some(p => p.name === w.trim())) $('#name').value = w; }
      return;
    }
    app.className = 'handy form';
    setze(`<header><b>Raum ${s.code}</b><span>${l.length} von ${R.MAX}</span></header>${runde(l, chef())}${taste('teilen', 'Link an Freunde schicken')}${chef() ? einstellungen() + taste('start', genug ? 'Losziehen' : 'Warte auf die anderen', 'haupt riesig', genug ? '' : 'disabled') : `<p class="frage">${esc(l[0].name)} startet gleich. Schau auf den großen Bildschirm.</p>${taste('eigene', 'Eigene Regeln ausdenken')}`}${taste('gehen', 'Raum verlassen', 'zart')}`);
  }
  const happy = () => (s.happy ? `<div class="happy"><b>Happy Hour</b>noch ${s.happy === 1 ? '1 Zug' : s.happy + ' Züge'}: zwei Würfel, doppelte Schlucke</div>` : '') + (s.strom ? `<div class="happy finster"><b>Stromausfall</b>nur flüstern, laut kostet 1 Schluck</div>` : '') + (s.paar && wer(s.paar.a) && wer(s.paar.b) ? `<div class="happy"><b>Verliebt</b>${esc(wer(s.paar.a).name)} und ${esc(wer(s.paar.b).name)} trinken zusammen</div>` : '');
  const platz = p => 1 + s.leute.filter(q => q.feld > p.feld).length;
  const regelText = () => s.regel ? `<div class="hausregel"><b>Hausregel</b>${esc(s.regel.text || K.regel[s.regel.i])}</div>` : '';
  const rang = () => [...s.leute].sort((a, b) => (b.id === s.sieger) - (a.id === s.sieger) || b.feld - a.feld || b.striche - a.striche);
  const endstand = () => `<ol class="rang ${s.leute.length > 6 ? 'zwei' : ''}">${rang().map(p => `<li>${fig(p)}<span>${esc(p.name)}</span>${striche(p.striche)}</li>`).join('')}</ol>`;
  function siegerText() { const p = wer(s.sieger); return p ? `<div class="sieger"><div class="buehne">${Grafik.kulisse(640, 300, 'ziel')}<div class="treppe">${rang().slice(0, 3).map((q, i) => `<div class="p${i + 1}">${fig(q, 'fig', i ? (i === 1 ? '' : 'schwips') : 'jubel')}<b>${i + 1}</b></div>`).join('')}</div>${ruhig ? '' : `<div class="konfetti">${Array.from({ length: 36 }, (_, i) => `<i style="left:${(i * 37) % 100}%;--d:${(i * 53) % 100 / 40}s;--t:${2.4 + (i * 29) % 100 / 60}s;--k:${['#ffb74a', '#e4472f', '#8a5cd6', '#35a058', '#59cfe0', '#f77fa8'][i % 6]}"></i>`).join('')}</div>`}</div><h2>${esc(p.name)} hat den Döner!</h2><p>Es gab nur den einen. ${esc(p.name)} regiert jetzt den Abend.</p></div>` : '<h2>Das Spiel ist vorbei</h2>'; }

  // Vorrecht des Siegers
  function erlass(meins) {
    const p = wer(s.sieger), e = s.erlass; if (!p) return '';
    if (e) { const x = ERLASS[e.nr], l = rang().slice(-1)[0]; return `<div class="deckel erlass" style="--f:#d6336c"><div class="kopf">${x.name}</div><div class="text lang">${e.nr === 0 && wer(e.wen) ? `${esc(wer(e.wen).name)} bringt ${esc(p.name)} für den Rest des Abends die Getränke.` : e.nr === 1 ? `„${esc(e.text)}“` : e.nr === 3 ? `${esc(l.name)} ist Letzter und holt ${esc(p.name)} den nächsten Döner.` : e.nr === 4 ? `${esc(p.name)} verteilt jetzt 5 Schlucke.` : `Alle posieren, wie ${esc(p.name)} es sagt.`}</div></div>`; }
    if (!meins) return `<p class="frage">${esc(p.name)} überlegt sich gerade einen Erlass …</p>`;
    return `<div class="erlasse"><p class="frage">Dein Vorrecht, such dir eins aus:</p>${ERLASS.map((x, i) => `<button class="erlassknopf" data-a="erlasswahl" data-i="${i}"><b>${x.name}</b>${x.kurz}</button>`).join('')}</div>`;
  }
  // Tasche mit drei Plätzen
  const geht = w => { if (!s) return false; if (R.RETTER.includes(w)) { const t = s.phase === 'ergebnis' && s.ergebnis.trinken.find(q => q.id === (itemFuer || id)); return !!(t && t.n); } return s.phase === 'wurf' && binDran() && !s.benutzt; };
  const tasche = () => `<div class="tasche">${[0, 1, 2].map(i => items[i] ? `<button data-a="itemzeigen" data-was="${items[i]}" class="${geht(items[i]) ? 'geht' : ''}">${Grafik.item(items[i])}<b>${ITEM[items[i]].name}</b></button>` : '<div>leer</div>').join('')}</div>`;
  const itemSeite = w => { itemWas = w; const x = ITEM[w], ok = geht(w), p = rolle === 'geraet' ? wer(itemFuer) : ich(); return `<div class="itemkopf">${Grafik.item(w, 'itemgross')}<h2>${x.name}</h2></div><p>${x.lang}</p>${!ok ? `<p class="klein">${R.RETTER.includes(w) ? 'Einsetzen kannst du es, sobald du trinken musst.' : 'Einsetzen kannst du es vor deinem Wurf, ein Item pro Zug.'}</p>` : R.OHNEZIEL.includes(w) ? taste('itemlos', x.knopf, 'haupt') : `<p class="frage">Bei wem?</p>${personen(s.leute.filter(q => q !== p), 'itemlos')}`}`; };

  // Handy: unten der eigene Stand und der Würfelknopf, oben immer das echte Brett
  function handySeite(p, d, my, ph) {
    if (ph === 'ende') return `<div class="reihe unten">${taste('menue', 'Menü', 'zart')}</div>`;
    return `<div class="jetzt ${my ? 'ichdran' : ''}">${fig(my ? p : d, 'fig', my ? 'jubel' : '')}<div><b>${my ? 'Du bist dran' : esc(d.name) + ' ist dran'}</b><small>Du: Feld ${p.feld} von ${s.brett.length - 1}, Platz ${platz(p)}</small></div>${konto(p)}${striche(p.striche)}</div>${happy()}${my && ph === 'wurf' ? wurfKnopf() : ''}${tasche()}<div class="wer">${s.leute.map(q => `<span class="${q === d ? 'an' : ''}">${fig(q)}${q === p ? 'Du' : esc(q.name)}</span>`).join('')}</div>${regelText()}<div id="hilfe"></div><div class="reihe unten">${taste('regeln', 'Regeln', 'zart')}${taste('menue', 'Menü', 'zart')}</div>`;
  }
  function handyKarte(p, d, my, ph) {
    const hilfe = (my ? '' : '<div id="hilfe"></div>') + taste('map', 'Map ansehen', 'zart klein1'), gezogen = my || s.pause ? '' : `<p class="frage">${esc(d.name)} hat gezogen</p>`;
    if (ph === 'ende') return `<div class="ende">${siegerText()}${erlass(id === s.sieger)}${endstand()}${taste('nochmal', 'Noch eine Runde', 'haupt')}</div>`;
    if (ph === 'wahl') return my ? knoepfe() : '';
    if (ph === 'karte') return gezogen + karte() + (my ? knoepfe() : '') + hilfe;
    if (ph === 'abstimmung') return karte() + (['alle', 'nie'].includes(s.karte.art) ? `<div class="jn"><button data-a="stimme" data-wen="ja" class="taste ${stimme === 'ja' ? 'haupt' : ''}">${s.karte.art === 'nie' ? 'Hab ich schon' : 'Trifft auf mich zu'}</button><button data-a="stimme" data-wen="nein" class="taste ${stimme === 'nein' ? 'haupt' : ''}">${s.karte.art === 'nie' ? 'Noch nie' : 'Ich doch nicht'}</button></div>` : personen(s.leute, 'stimme')) + `<p class="klein mitte">${stimme ? 'Du kannst noch ändern. ' : ''}${s.gestimmt.length} von ${s.leute.length} haben abgestimmt</p>` + (my || chef() ? knoepfe() : '') + hilfe;
    if (ph !== 'ergebnis') return '';
    const e = s.ergebnis, t = e.trinken.find(t => t.id === id), sp = e.slot ? 'spaeter' + (spannend(e.slot) ? ' lang1' : '') : '';
    return (t ? `<div class="${sp} voll"><div class="du ${t.n ? '' : 'frei'}">${t.zock === 'verloren' ? 'Verzockt! ' : t.zock ? 'Gewonnen! ' : ''}Du trinkst <b>${t.n ? schluck(t.n, p) : 'nichts'}</b></div>${t.n && !t.zock && t.n < R.HOECHST ? taste('zocken', 'Doppelt oder nichts', 'pink') : ''}${t.n ? items.filter((w, i) => R.RETTER.includes(w) && items.indexOf(w) === i).map(w => `<button class="taste lila retter" data-a="itemzeigen" data-was="${w}">${Grafik.item(w)}<span>${ITEM[w].name}: ${ITEM[w].kurz}</span></button>`).join('') : ''}${t.n && !t.ok ? taste('getrunken', 'Ich trinke, Prost!', 'haupt') : ''}</div>` : '') + ergebnis() + (my ? knoepfe() : '') + hilfe;
  }
  // Leben in der Stadt, nur auf dem großen Bildschirm
  const NACHT = `<div class="nacht"><i class="schnuppe"></i><i class="schnuppe zwei"></i><svg class="wolke1" viewBox="0 0 200 60"><path d="M20 52q-18-2-16-18 4-14 22-10 6-20 30-18 18 0 26 14 14-10 30 0 16-8 30 4 20-4 24 12 2 14-14 16z" fill="#8a6b94"/></svg><svg class="wolke1 zwei" viewBox="0 0 200 60"><path d="M20 52q-18-2-16-18 4-14 22-10 6-20 30-18 18 0 26 14 14-10 30 0 16-8 30 4 20-4 24 12 2 14-14 16z" fill="#6f5a86"/></svg><svg class="katze" viewBox="0 0 100 60"><path d="M18 54V36q-10-4-8-20 2-8 6-2-2 12 8 14h38l2-14 7 6h8l7-6 2 16q0 10-12 11v13h-6V44H28v10z" fill="#060d0b"/><circle cx="71" cy="25" r="2.500" fill="#ffd24a"/><circle cx="81" cy="25" r="2.500" fill="#ffd24a"/></svg></div>`;
  // Kreidetafel mit der Regel, die gerade gilt
  function tafel() {
    const t = s.regel ? s.regel.text || K.regel[s.regel.i] : '', neu = t !== tafelText; tafelText = t;
    return `<div class="tafel ${neu ? 'neueregel' : ''}"><b>Hausregel</b><p>${t ? esc(t) : 'Noch gilt keine. Der gelbe Stapel bringt eine.'}</p>${t ? `<small>Wer sie bricht, trinkt ${schluck(R.menge(s))}.</small>` : ''}</div>`;
  }
  function tisch() {
    if (s.phase !== 'ende') Casino.spotLaden(); // Werbespot rechtzeitig holen
    const letzteRunde = Math.max(...s.leute.map(p => p.feld)) >= s.brett.length - 8;
    const h = rolle === 'handy', g = rolle === 'geraet', ph = s.phase, d = dran(), my = binDran(), ich1 = h && ich(); app.className = 'tv tisch' + (g || h ? ' geraet' : '') + (h && my && ph === 'wurf' ? ' istdran' : '') + (h && mapAn ? ' map' : '') + (h ? ' amhandy' : '');
    if (!$('#feld')) { bild = ''; app.innerHTML = `<div id="feld"><div id="brett"></div>${h ? '' : NACHT}<div class="disco"><i></i><i></i><i></i><i></i></div><div id="wuerfel"></div><div id="karte"></div>${h ? taste('map', 'Zurück zur Karte', 'haupt zurueck') : ''}</div><aside id="seite"></aside>${g || h ? '' : '<button class="ecke" data-a="voll">Vollbild und Ton</button>'}`; brett = new Brett($('#brett')); }
    const l = s.leute;
    if (h) $('#seite').innerHTML = handySeite(ich1, d, my, ph); else $('#seite').innerHTML = `${ph === 'ende' ? '' : `<div class="jetzt">${fig(d)}<div><small>Jetzt dran</small><b>${esc(d.name)}</b></div></div>${happy()}`}${g && ph === 'wurf' ? wurfKnopf() + (d.items && d.items.length ? taste('tasche', 'Tasche: ' + (d.items.length === 1 ? '1 Item' : d.items.length + ' Items'), 'lila') : '') : ''}<div class="liste ${l.length > 7 ? 'voll' : ''}">${l.map((p, i) => `<div class="${i === s.dran && ph !== 'ende' ? 'an' : ''}">${fig(p)}<span>${esc(p.name)}</span>${taschen(p)}${konto(p)}${striche(p.striche)}</div>`).join('')}</div>${ph === 'ende' ? '' : tafel()}${ph === 'ende' || l.length > 7 ? '' : `<div class="ticker">${tickerHtml()}</div>`}${g ? `<div class="reihe unten">${taste('regeln', 'Regeln', 'zart')}${taste('menue', 'Menü', 'zart')}</div>` : `<p class="raum">Mitspielen: <b>${s.code}</b></p>`}<div id="hilfe"></div>`;
    if (!brett.zeichnen(s)) brett.setzen(s);
    if (h) brett.el.querySelectorAll('.stein').forEach(e => e.classList.toggle('ich', e.dataset.id === id));
    const k = $('#karte'); let m = '';
    if (h) m = handyKarte(ich1, d, my, ph);
    else if (ph === 'ende') m = `<div class="ende">${siegerText()}${erlass(g)}${endstand()}${g ? taste('nochmal', 'Noch eine Runde', 'haupt') : ''}</div>`;
    else if (ph === 'wahl') m = g ? knoepfe() : `<div class="deckel" style="--f:#1b1a17"><div class="kopf">Freie Wahl</div><div class="text lang">${esc(d.name)} sucht einen Stapel aus.</div></div>`;
    else if (ph === 'ergebnis') m = ergebnis() + (g ? knoepfe() : '');
    else if (ph === 'karte') m = karte() + (g ? knoepfe() : '');
    else if (ph === 'abstimmung') m = karte() + `<div class="wahllokal">${l.map(p => `<div class="${s.gestimmt.includes(p.id) ? 'da' : ''}">${fig(p)}</div>`).join('')}</div><p class="stand">${s.gestimmt.length} von ${l.length} haben am Handy abgestimmt</p>`;
    if (k.dataset.m !== m) { const neu = kartenKey(); k.classList.toggle('still', k.dataset.k === neu); k.dataset.k = neu; k.dataset.m = m; k.innerHTML = m; }
    k.classList.toggle('an', !!m); k.classList.toggle('dicht', ph === 'ende'); tick();
    app.classList.toggle('endspurt', letzteRunde && ph !== 'ende');
    if (letzteRunde && ph !== 'ende' && letzte !== s.code) { letzte = s.code; banner('Endspurt!', 'Der Döner ist schon zu riechen'); }
  }

  // ---------- Uhr und Hilfe, wenn jemand schläft ----------
  function tick() {
    const w = $('#warteauf'); if (w && s && s.phase === 'ergebnis' && !$('[data-a=weiter]', w) && N.jetzt() - s.seit >= R.WARTE) w.innerHTML = warteHtml(R.offene(s).filter(t => t.id !== id));
    const h = $('#hilfe'); if (h && s && rolle === 'handy') { const zeig = !binDran() && !['lobby', 'ende'].includes(s.phase) && (N.jetzt() - s.seit > 46000); if (zeig !== !!h.firstChild) h.innerHTML = zeig ? taste('ueberspringen', esc(dran().name) + ' überspringen', 'zart') : ''; }
  }
  setInterval(tick, 1000);

  // ---------- Knöpfe ----------
  const tun = (b, el) => sicher(() => N.tun(Object.assign({ stand: (alt || s).nr }, rolle === 'geraet' ? { fuer: (['start', 'raus', 'minuten', 'nochmal', 'einstellen', 'erlass'].includes(b.a) ? s.leute[0] : dran() || s.leute[0]).id } : {}, b)), el);
  function klick(e) {
    const el = e.target.closest('[data-a]'); if (!el) return; const a = el.dataset.a, d = el.dataset; if (!s) { if (a === 'zu') zu(); return; }
    if (a === 'heim' || a === 'startseite') { zu(); if (rolle !== 'geraet') history.replaceState(null, '', location.pathname); return startseite(); }
    if (a === 'voll') { const D = document, f = D.documentElement; return D.fullscreenElement ? D.exitFullscreen() : (f.requestFullscreen || f.webkitRequestFullscreen || (() => melden('Hier geht kein Vollbild. Leg die Seite auf den Home-Bildschirm.'))).call(f); }
    if (a === 'zu') return zu();
    if (a === 'ton') { N.merken({ ton: N.ich.ton === false }); FX.stellen({ ton: N.ich.ton !== false }); FX.ton('gut'); return auf(menue()); }
    if (a === 'ruhe') { ruhig = !ruhig; N.merken({ ruhig }); document.body.classList.toggle('ruhig', ruhig); FX.stellen({ ruhig }); Casino.stellen({ ruhig }); bild = ''; malen(); return zu(); }
    if (a === 'teilen') { const t = { title: 'Kneipentour', text: 'Komm in die Runde! Code ' + s.code, url: link() }; return navigator.share ? navigator.share(t).catch(() => {}) : navigator.clipboard.writeText(link()).then(() => melden('Link kopiert'), () => melden(link())); }
    if (a === 'brett') { auf('<div id="brettgross"></div>', 'weit'); return new Brett($('#brettgross')).zeichnen(s); }
    if (a === 'regeln') return auf(regeln());
    if (a === 'menue') return auf(menue());
    if (a === 'waehlen') { wahl.has(d.wen) ? wahl.delete(d.wen) : wahl.add(d.wen); const y = $('#karte').scrollTop; malen(); $('#karte').scrollTop = y; return; }
    if (a === 'minuten' || a === 'schluck') return tun({ a: 'einstellen', [a]: +d.v }, el);
    if (a === 'taxi') return tun({ a: 'wurf', taxi: true }, el);
    if (a === 'risiko') return tun({ a: 'ziehen', risiko: true }, el);
    if (a === 'map') { mapAn = !mapAn; app.classList.toggle('map', mapAn); return; }
    if (a === 'film') { zu(); return filmZeigen(); }
    if (a === 'tasche') { itemFuer = dran().id; return auf(`<h2>Tasche von ${esc(dran().name)}</h2>${dran().items.map(w => `<button class="taste lila retter" data-a="itemzeigen" data-was="${w}">${Grafik.item(w)}<span>${ITEM[w].name}: ${ITEM[w].kurz}</span></button>`).join('')}`); }
    if (a === 'retten') { if (!s.ergebnis || !s.ergebnis.trinken.some(q => q.id === d.wen)) return; const p = wer(d.wen), t = s.ergebnis.trinken.find(q => q.id === d.wen); itemFuer = d.wen; return auf(`<h2>${esc(p.name)}, was tust du?</h2>${!t.zock && t.n < R.HOECHST ? taste('zocken', 'Doppelt oder nichts', 'pink', `data-wen="${d.wen}"`) : ''}${p.items.filter(w => R.RETTER.includes(w)).map(w => `<button class="taste lila retter" data-a="itemzeigen" data-was="${w}">${Grafik.item(w)}<span>${ITEM[w].name}: ${ITEM[w].kurz}</span></button>`).join('') || '<p class="klein">Keine Items zum Retten in der Tasche.</p>'}`); }
    if (a === 'itemzeigen') { if (rolle !== 'geraet') itemFuer = null; return auf(itemSeite(d.was)); }
    if (a === 'itemlos') { zu(); return tun({ a: 'item', was: itemWas, wen: d.wen, ...(rolle === 'geraet' ? { fuer: itemFuer } : {}) }); }
    if (a === 'erlasswahl') { const x = ERLASS[d.i]; if (x.wen) return auf(`<h2>Wer wird dein Kellner?</h2>${personen(s.leute.filter(q => q.id !== s.sieger), 'erlasswen')}`); if (x.text) return auf(`<h2>Dein Döner-Gesetz</h2>${regelFeld('erlasstext', 'So sei es')}`); return tun({ a: 'erlass', was: +d.i }, el); }
    if (a === 'erlasswen') { zu(); return tun({ a: 'erlass', was: 0, wen: d.wen }); }
    if (a === 'erlasstext') { const t = $('#regeltext').value; return sicher(async () => { await N.tun({ stand: s.nr, fuer: rolle === 'geraet' ? s.leute[0].id : undefined, a: 'erlass', was: 1, text: t }); zu(); }, el); }
    if (a === 'geben' || a === 'gabeweg') { if (!s.ergebnis || !s.ergebnis.slot) return; if (a === 'gabeweg') gabe = {}; else if (gabeSumme() < s.ergebnis.slot.topf) { gabe[d.wen] = (gabe[d.wen] || 0) + 1; FX.ton('tick'); } const y = $('#karte').scrollTop; malen(); $('#karte').scrollTop = y; return; }
    if (a === 'verteilen') return tun({ a, an: gabe }, el);
    if (a === 'zocken') zu();
    if (a === 'zocken') return tun(rolle === 'geraet' ? { a, fuer: d.wen } : { a }, el);
    if (a === 'schenkwahl') return auf(`<h2>Wer trinkt ${gutText(Math.min(4, dran().gut))}?</h2>${personen(s.leute.filter(q => q !== dran()), 'schenken')}`);
    if (a === 'schenken') { zu(); return tun({ a, wen: d.wen }); }
    if (a === 'karten') return auf(uebersicht(), 'weit');
    if (a === 'eigene') return auf(eigene());
    if (a === 'regeltippen') return auf(`<h2>Deine Hausregel</h2>${regelFeld('regelselbst', 'Diese Regel gilt')}`);
    if (a === 'regelneu' || a === 'regelselbst') { const t = $('#regeltext').value; return sicher(async () => { await N.tun({ stand: (alt || s).nr, fuer: rolle === 'geraet' ? (a === 'regelneu' ? s.leute[0] : dran()).id : undefined, a, text: t }); if (a === 'regelneu') auf(eigene()); else zu(); }, el); }
    if (a === 'regelweg') return sicher(async () => { await N.tun({ a, text: s.eigene[d.i].t, fuer: rolle === 'geraet' ? s.leute[0].id : undefined }); auf(eigene()); }, el);
    if (a === 'wahl') return tun({ a, art: d.art }, el);
    if (a === 'stimme') { stimme = d.wen; malen(); return tun({ a, wen: d.wen }); }
    if (a === 'verlierer') return tun({ a, wen: [...wahl] }, el);
    if (a === 'raus' || a === 'gehen') {
      if (!el.classList.contains('sicher') && s.phase !== 'lobby') { el.classList.add('sicher'); el.textContent = 'Wirklich? Noch mal tippen'; return; }
      zu(); if (a === 'raus') return tun({ a: 'raus', wen: d.wen }, el);
      return sicher(async () => { await N.tun({ a: 'raus' }); N.beiWeg('Du bist raus. Bis bald!'); }, el);
    }
    if (a === 'neuesspiel') { if (!el.classList.contains('sicher')) { el.classList.add('sicher'); el.textContent = 'Wirklich alles löschen? Noch mal tippen'; return; } zu(); N.lokalLeeren(); return startseite(); }
    if (a === 'ohne' || a === 'ueberspringen') zu();
    return tun({ a }, el);
  }
  // ---------- Fenster ----------
  const F = $('#fenster');
  function auf(h, k) { F.className = 'an ' + (k || ''); F.innerHTML = `<div class="innen">${h}${taste('zu', 'Schließen', k ? 'haupt' : 'zart')}</div>`; }
  function zu() { F.className = ''; F.innerHTML = ''; }
  F.onclick = e => (e.target === F ? zu() : klick(e));
  const regelFeld = (a, t) => `<label for="regeltext">Schreib kurz auf, was gilt und wer trinkt</label><textarea id="regeltext" maxlength="90" rows="3" placeholder="Wer lacht, trinkt."></textarea>${taste(a, t, 'haupt')}`;
  const eigene = () => { const l = s.eigene || []; return `<h2>Eigene Regeln</h2><p>Sie liegen mit im Stapel „Hausregel“ und kommen bevorzugt dran.</p>${regelFeld('regelneu', 'In den Stapel legen')}${l.length ? `<ul class="eigene">${l.map((e, i) => `<li><span>${esc(e.t)}<small>von ${esc(e.von)}${e.dran ? ', war schon dran' : ''}</small></span>${chef() || (ich() && ich().name === e.von) ? `<button class="x" data-a="regelweg" data-i="${i}" aria-label="Regel löschen">×</button>` : ''}</li>`).join('')}</ul>` : ''}`; };
  // Alle Karten auf einen Blick
  function uebersicht() {
    const f = { ...FARBE, ereignis: '#c4662a', falle: '#5b6b78' }, vor = { alle: 'Alle, ', eher: 'Wer von euch ' }, teil = a => `<section style="--f:${f[a]}"><h3 class="${a === 'regel' ? 'dunkel' : ''}">${ART[a].name}<small>${K[a].length} ${a === 'falle' ? 'Arten' : 'Karten'}</small></h3><p>${ART[a].kurz}</p><details><summary>Aufklappen</summary><ul>${K[a].map(t => `<li>${esc(a === 'nie' ? nieText(t) : (vor[a] || '') + t.replace('… ', ''))}</li>`).join('')}</ul></details></section>`;
    const n = Object.values(K).reduce((x, y) => x + y.length, 0), feld = (a, c) => `<li><b>${ART[a].name}</b> ${ART[a].kurz}</li>`;
    return `<h2>Alle Karten</h2><p>${n} Karten in ${Object.keys(K).length} Stapeln, dazu Sonderfelder und Überraschungen.</p><div class="alle">${R.STAPEL.map(teil).join('')}${teil('ereignis')}${teil('falle')}
      <section style="--f:#8a5cd6"><h3>Items<small>${R.ITEMS.length} Stück</small></h3><p>Aus Kisten, höchstens 3 in der Tasche.</p><ul>${R.ITEMS.map(w => `<li class="mitbild">${Grafik.item(w, 'sym')}<span><b>${ITEM[w].name}</b> ${ITEM[w].lang}</span></li>`).join('')}</ul></section>
      <section style="--f:#d6336c"><h3>Vorrecht des Siegers</h3><p>Wer den Döner holt, wählt eins:</p><ul>${ERLASS.map(x => `<li><b>${x.name}</b> ${x.kurz}</li>`).join('')}</ul></section>
      <section style="--f:#d6336c"><h3>Spielautomat</h3><p>Drei gleiche Symbole bringen:</p><ul>${Karten.SLOT.map(([a, t]) => `<li class="mitbild">${Grafik.symbol(a)}${t}</li>`).join('')}<li>Gewinnchance: 35 %</li><li>Ein Paar: knapp daneben, nichts passiert</li><li>Niete: 1 Schluck trinken</li><li>Erhöhen: bei Gewinn 3 Striche extra, bei einer Niete 2 Schlucke</li></ul></section>
      <section style="--f:#2f86d6"><h3>Sonderfelder</h3><ul>${feld('item')}${feld('wasserfall')}${feld('becher')}<li><b>Kneipe</b> Wer genau dort hält, bekommt 1 Strich.</li></ul></section>
      <section style="--f:#8a5cd6"><h3>Überraschungen</h3><ul>${R.EVENTS.map(feld).join('')}${feld('wasser')}${feld('werbung')}</ul></section>
      <section style="--f:#35a058"><h3>Striche und Schlucke</h3><ul><li><b>Taxi</b> 2 Striche bringen dich 3 Felder weiter.</li><li><b>Doppelt oder nichts</b> Musst du trinken, kannst du zocken. Gewinnst du, trinkst du nichts und darfst die Schlucke verteilen. Verlierst du, wird es doppelt, höchstens ${R.HOECHST}.</li><li><b>Verteilen</b> Vor deinem Wurf gibst du bis zu 4 gesammelte Schlucke an eine Person weiter.</li></ul></section></div>`;
  }
  const regeln = () => `<h2>So geht’s</h2>${taste('film', 'Erklärfilm ansehen', 'pink')}${taste('karten', 'Alle Karten ansehen')}<p>Es gibt nur einen Döner. Wer zuerst da ist, gewinnt und darf sich am Ende ein Vorrecht aussuchen. Du würfelst mit zwei Würfeln: Der weiße sagt, wie weit du gehst, der bunte, von welchem Stapel du ziehst.</p><dl>${R.FARBEN.map(f => `<dt style="--f:${FARBE[f]}">${ART[f].name}</dt><dd>${ART[f].kurz}</dd>`).join('')}<dt style="--f:#c4662a">Sonderfelder</dt><dd>Kiste, Spielautomat, Wasserfall, Becherwurf und Unterwegs. Hier zählt der bunte Würfel nicht.</dd></dl><p><b>Striche</b> bekommst du für geschaffte Mutproben und wenn du genau an einer Kneipe hältst. Für 2 Striche kommt ein Taxi: 3 Felder extra.</p><p><b>Items</b> findest du in Überraschungskisten, zum Start hat jeder eins. In die Tasche passen 3. Die Hälfte rettet dich vor einer Strafe, die andere Hälfte setzt du vor deinem Wurf ein.</p><p><b>Zocken:</b> Musst du trinken, kannst du auf „Doppelt oder nichts“ gehen. Gewonnene Schlucke verteilst du vor deinem Wurf an andere. Es geht nur um Striche und Schlucke, nie um Geld.</p><p><b>Überraschungen</b> kommen, wann sie wollen: Happy Hour, Stromausfall, Razzia, Kistenregen oder Liebesalarm.</p><p><b>Fallen</b> liegen versteckt auf dem Brett. Manchmal ist es auch ein Schatz.</p><p>Zwischendurch gibt es Wasserrunden. Aussetzen ist immer erlaubt.</p>`;
  const menue = () => { const p = ich(), g = rolle === 'geraet', c = chef(); return `<h2>Menü</h2>${s.phase !== 'ende' ? taste('eigene', 'Eigene Regeln') : ''}${p && !g ? taste('ohne', p.ohne ? 'Wieder mit Alkohol' : 'Ab jetzt alkoholfrei') : ''}${taste('ton', N.ich.ton === false ? 'Ton einschalten' : 'Ton ausschalten', 'zart')}${taste('ruhe', ruhig ? 'Bewegungen einschalten' : 'Bewegungen ausschalten (Sparmodus)', 'zart')}${c && s.phase !== 'ende' ? taste('ueberspringen', 'Diesen Zug überspringen') : ''}${c ? s.leute.filter(q => g || q.id !== id).map(q => taste('raus', esc(q.name) + ' herausnehmen', 'zart', `data-wen="${q.id}"`)).join('') : ''}${g ? taste('neuesspiel', 'Spiel beenden und löschen', 'zart') : taste('teilen', 'Link an Freunde schicken') + taste('gehen', 'Spiel verlassen', 'zart')}`; };

  let gr; addEventListener('resize', () => { clearTimeout(gr); gr = setTimeout(() => { if (brett && s && s.brett && !spielt) brett.zeichnen(s); }, 200); });
  if ('serviceWorker' in navigator && !NUR_GERAET && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
  const q = new URLSearchParams(location.search), c = (q.get('r') || '').toUpperCase().slice(0, 4);
  startseite(c); if (c && !NUR_GERAET) sicher(() => rein(c, q.has('tv') ? 'tv' : 'handy')); else if (NUR_GERAET && N.lokalerRaum()) sicher(() => rein(N.lokalerRaum(), 'geraet'));
})();
