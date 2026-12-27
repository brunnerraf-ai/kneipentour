/* Anzeige: macht aus der Sicht des Servers die Bildschirme. Rollen: handy (spielt mit), tv (zeigt nur), geraet (alles auf einem). */
(function () {
  'use strict';
  const R = Regeln, N = Netz, { K, ART } = Karten, $ = (s, e) => (e || document).querySelector(s), app = $('#app'), warte = ms => new Promise(ok => setTimeout(ok, ms));
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const NUR_GERAET = !!window.NUR_GERAET;
  let ruhig = N.ich.ruhig != null ? N.ich.ruhig : matchMedia('(prefers-reduced-motion: reduce)').matches;
  const HOP = () => (ruhig ? 90 : 260); document.body.classList.toggle('ruhig', ruhig); FX.stellen({ ruhig, ton: N.ich.ton !== false });
  let rolle = null, s = null, id = null, stimme = null, alt = null, spielt = false, brett = null, wahl = new Set(), kartenNr = -1, bild = '', letzte = '';

  const fig = (p, k, w) => Figuren.svg(p.figur, k, w), leute = () => s.leute, wer = i => s.leute.find(p => p.id === i), dran = () => s.leute[s.dran], ich = () => wer(id), chef = () => rolle === 'geraet' || (s.leute[0] && s.leute[0].id === id), binDran = () => rolle === 'geraet' || (rolle === 'handy' && dran() && dran().id === id);
  const schluck = (n, p) => (n === 1 ? '1 Schluck' : n + ' Schlucke') + (p && p.ohne ? ' Alkoholfreies' : '');
  const und = l => (l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' und ' + l[l.length - 1]);
  // Strichliste wie auf dem Bierdeckel
  const striche = n => { let o = '', x = 3; const z = Math.min(n, 15); for (let i = 1; i <= z; i++) { if (i % 5) { o += `M${x} 3v16`; x += 6; } else { o += `M${x - 27} 17L${x} 5`; x += 9; } } return n ? `<svg class="striche" viewBox="0 0 ${x + 2} 22" role="img" aria-label="${n} Striche"><path d="${o}"/></svg>` : ''; };
  const taste = (a, t, k, d) => `<button class="taste ${k || ''}" data-a="${a}" ${d || ''}>${t}</button>`;
  const link = () => location.origin + location.pathname + '?r=' + s.code;
  const wuerfelBild = n => `<svg viewBox="0 0 60 60"><rect x="3" y="3" width="54" height="54" rx="12" fill="#f3e6c8" stroke="#1b1a17" stroke-width="4"/>${({ 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] }[n]).map(i => `<circle cx="${16 + (i % 3) * 14}" cy="${16 + Math.floor(i / 3) * 14}" r="5" fill="#1b1a17"/>`).join('')}</svg>`;
  const farbBild = f => `<svg viewBox="0 0 60 60"><rect x="3" y="3" width="54" height="54" rx="12" fill="${FARBE[f]}" stroke="#f3e6c8" stroke-width="4"/>${f === 'joker' ? `<text x="30" y="41" text-anchor="middle" font-size="30" class="ortname">?</text>` : ''}</svg>`;

  function melden(t) { const m = $('#meldung'); m.textContent = t; m.classList.add('an'); clearTimeout(melden.t); melden.t = setTimeout(() => m.classList.remove('an'), 3200); }
  async function sicher(f, knopf) { if (knopf) knopf.disabled = true; try { return await f(); } catch (e) { if (!e.user) console.warn(e); melden(e.message || 'Das hat nicht geklappt'); } finally { if (knopf) knopf.disabled = false; } }

  // ---------- Startseite ----------
  function startseite(code) {
    fxKey = ''; document.body.classList.remove('party');
    rolle = null; s = alt = null; brett = null; N.verlassen(); app.className = 'start';
    const weiter = N.ich.code && !NUR_GERAET ? `<button class="taste zart" data-s="zurueck">Zurück in Raum ${N.ich.code}</button>` : '';
    app.innerHTML = `<div class="titelbild">${Grafik.kulisse(Math.round(innerWidth * (innerWidth > 700 ? 1 : 1.300)), Math.round(innerHeight * .660 * (innerWidth > 700 ? 1 : 1.300)))}<div class="schild"><h1>Kneipen<br>tour</h1><p>Von Zuhause bis zum Döner um 4 Uhr früh</p></div><div class="parade">${[0, 2, 7, 1, 10].map((i, k) => Figuren.svg(i, 'fig', ['jubel', '', 'prost', '', 'jubel'][k])).join('')}</div></div><div class="wahl">
      ${NUR_GERAET ? '' : `${weiter}<form class="block" id="codeform"><label for="code">Raumcode vom Bildschirm</label><div class="reihe"><input id="code" maxlength="4" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="ABCD" value="${esc(code || '')}"><button class="taste haupt">Mitspielen</button></div><button type="button" class="nurtext" data-s="zuschauen">Dieses Gerät ist der Bildschirm (Tablet, Fernseher)</button></form>
      <button class="taste" data-s="neu">Neue Runde eröffnen</button>`}
      <button class="taste ${NUR_GERAET ? 'haupt' : ''}" data-s="geraet">${NUR_GERAET ? 'Losspielen' : 'Alles auf einem Gerät spielen'}</button>
      <button class="taste zart" data-s="karten">Alle Karten ansehen</button>
      <p class="klein">Ab 18. Kein Spiel ist es wert, dass es jemandem schlecht geht: Jeder darf jederzeit aussetzen oder alkoholfrei spielen. Danach fährt niemand mehr.</p>
      <details class="klein"><summary>Schriften und Technik</summary>Bowlby One und Familjen Grotesk (SIL Open Font License). QR-Code: Kazuhiko Arase (MIT). Figuren, Karten und Grafik: eigene.</details></div>`;
    const c = $('#code'); if (c) c.oninput = () => { c.value = c.value.toUpperCase().replace(/[^A-Z0-9]/g, ''); };
    const f = $('#codeform'); if (f) f.onsubmit = e => { e.preventDefault(); if (c.value.length < 4) return melden('Der Code hat 4 Zeichen'); sicher(() => rein(c.value, 'handy'), $('button', f)); };
    app.onclick = e => {
      const b = e.target.closest('[data-s]'); if (!b) return; const a = b.dataset.s;
      if (a === 'karten') return auf(uebersicht(), 'weit');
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

  // ---------- Neuer Stand ----------
  N.beiFunk = an => document.body.classList.toggle('offline', !an);
  N.beiWeg = t => { N.merken({ code: null }); history.replaceState(null, '', location.pathname); startseite(); melden(t); };
  N.beiNeu = x => {
    if (!rolle) return;
    s = x.sicht; id = x.id; stimme = x.stimme;
    if (!spielt) zeigen();
  };
  async function zeigen() {
    if (spielt) return; spielt = true;
    try {
      while (s && rolle) {
        const jetzt = s, wurf = alt && alt.code === jetzt.code && jetzt.zug && jetzt.zuege === alt.zuege + 1 && jetzt.phase !== 'wurf';
        if (jetzt.nr !== kartenNr) { wahl.clear(); kartenNr = jetzt.nr; }
        if (wurf) await wurfZeigen(jetzt); 
        alt = jetzt; if (rolle) { malen(); effekt(jetzt); } if (s === jetzt) break;
      }
    } finally { spielt = false; }
  }
  // Welcher Effekt passt zum neuen Bild? Am Handy nur, was einen selbst betrifft, sonst wird es zu viel.
  let fxKey = '', fxZock = 0, fxZeit = 0;
  function effekt(j) {
    const gross = rolle !== 'handy', e = j.ergebnis, a = j.karte && j.karte.art, key = [j.code, j.zuege, j.phase, j.phase === 'wurf' ? j.dran : '', a, !!(e && e.geschenk)].join(), zk = e ? e.trinken.filter(t => t.zock).length : 0, meins = e && e.trinken.find(t => t.id === id);
    document.body.classList.toggle('party', !!j.happy && j.phase !== 'ende');
    if (key === fxKey) { if (zk > fxZock) { const t = e.trinken.filter(t => t.zock).find(t => gross || t.id === id); if (t) { const g = (gross ? e.trinken.filter(t => t.zock).slice(-1)[0] : t).zock === 'gewonnen'; if (g) { FX.brunnen(); FX.ton('jackpot'); } else { FX.wackeln(); FX.ton('pech'); } FX.summen(g ? [40, 40, 40, 40, 120] : 400); } } fxZock = zk; return; }
    const erstes = !fxKey; fxKey = key; fxZock = zk; clearTimeout(fxZeit); if (erstes && j.phase !== 'ende') return;
    if (j.phase === 'wurf' && binDran() && !gross) { FX.summen([80, 60, 80]); FX.ton('gong'); }
    if (j.phase === 'ende') { FX.feuerwerk(gross ? 12 : 5); FX.konfetti(); FX.ton('fanfare'); return; }
    if (e && e.slot) {
      if (gross || binDran()) FX.ton('walze');
      fxZeit = setTimeout(() => { if (!gross && !binDran() && !meins) return; const w = e.slot.w, drei = w[0] === w[1] && w[1] === w[2]; if (drei) { FX.korken(110); FX.feuerwerk(5); FX.leuchten(); FX.ton('jackpot'); FX.summen([60, 40, 60, 40, 60, 40, 300]); } else if (e.slot.gut) { FX.brunnen(); FX.ton('gut'); } else { FX.wackeln(); FX.ton('pech'); FX.summen(300); } }, ruhig ? 0 : 2400); return;
    }
    if (e) { if (e.trinken.length) { if (gross || meins) { FX.schaum(); FX.blasen(); FX.ton('prost'); FX.summen(meins ? 250 : 0); } } else if (gross || binDran()) { FX.konfetti(); FX.ton('gut'); } return; }
    if (j.phase !== 'karte' && j.phase !== 'abstimmung') return;
    if (!gross && !binDran()) return;
    ({ mut: () => { FX.feuer(); FX.ton('feuer'); }, ereignis: () => { FX.leuchten(); FX.wackeln(); FX.ton('blitz'); }, wasser: () => { FX.regen(); FX.ton('regen'); }, wasserfall: () => { FX.bierregen(); FX.ton('regen'); }, regel: () => { FX.wackeln(); FX.ton('stempel'); }, happy: () => { FX.konfetti(); FX.korken(40); FX.ton('party'); }, slot: () => { FX.brunnen(); FX.ton('gut'); } }[a] || (() => { FX.sterne(innerWidth / 2, innerHeight * .3); FX.ton('wusch'); }))();
  }
  // Echter 3D-Würfel: dreht sich auf die richtige Seite
  const LAGE = [[0, 0], [0, 180], [0, -90], [0, 90], [-90, 0], [90, 0]];
  function kubus(seiten, ziel, k) {
    const [x, y] = LAGE[ziel], q = 1 + (k % 2);
    return `<div class="platz" style="--k:${k}"><div class="kubus" style="--x:${x + 360 * (q + 1)}deg;--y:${y + 360 * (3 - q)}deg">${seiten.map((h, i) => `<div class="s s${i}">${h}</div>`).join('')}</div></div>`;
  }
  const weisser = (n, k) => kubus([1, 2, 3, 4, 5, 6].map(wuerfelBild), n - 1, k), bunter = (f, k) => kubus(R.FARBEN.map(farbBild), R.FARBEN.indexOf(f), k);
  function banner(t, u) { const f = $('#feld'); if (!f) return; const b = document.createElement('div'); b.className = 'banner'; b.innerHTML = `<b>${esc(t)}</b><span>${esc(u)}</span>`; f.append(b); setTimeout(() => b.remove(), 2600); }
  async function wurfZeigen(j) {
    const z = j.zug, p = j.leute.find(q => q.id === z.wer); if (!p) return;
    const w = $('#wuerfel'); if (!w) return;
    const k = $('#karte'); if (k) k.classList.remove('an');
    if (brett) { const pos = {}; pos[p.id] = z.von; brett.setzen({ ...j }, pos); }
    const eins = z.zahl - (z.zwei || 0), art = j.brett[z.nach], bunt = art === 'karte' || art.startsWith('ort');
    w.innerHTML = `<div class="wurf"><p>${fig(p, 'mittel', 'jubel')}${esc(p.name)}${z.taxi ? ' nimmt ein Taxi' : ' würfelt'}</p><div class="paar ${z.zwei ? 'drei' : ''}">${weisser(eins, 0)}${z.zwei ? weisser(z.zwei, 1) : ''}${bunter(z.farbe, 2)}</div><b class="nachher">${z.zahl}${z.taxi ? ' + ' + R.TAXI : ''} vor${bunt ? `<em style="--f:${FARBE[z.farbe]}">${ART[z.farbe].name}</em>` : ''}</b></div>`;
    const hier = brett || p.id === id; if (z.taxi && hier) FX.taxi(); if (hier) FX.ton('wuerfel');
    w.classList.add('an'); await warte(ruhig ? 300 : 1450); if (w.firstChild) w.firstChild.classList.add('da'); await warte(ruhig ? 500 : 900); w.classList.remove('an');
    if (brett) await brett.laufen(j, p.id, z.von, z.nach, HOP(), (da, [bx, by]) => { const f = $('#brett').getBoundingClientRect(); FX.staub(f.left + bx, f.top + by); if (da) FX.sterne(f.left + bx, f.top + by); FX.ton(da ? 'landen' : 'hop'); }); else await warte((z.nach - z.von) * HOP());
    if (z.ort != null) { if (brett) { banner(R.ORTE[z.ort], p.name + ' bekommt einen Strich'); FX.ton('gut'); } await warte(ruhig ? 300 : 1100); }
    else if (brett && j.phase !== 'ende' && j.zuege % 3 === 1) { const l = Karten.RUF[z.taxi ? 'taxi' : z.zahl === 1 ? 'kurz' : z.zahl > 5 ? 'weit' : 'normal']; brett.rufen(z.nach, l[(j.zuege * 7 + z.zahl) % l.length]); await warte(ruhig ? 700 : 1300); }
    else await warte(300);
  }

  // ---------- Karte ----------
  const kartentext = () => { const c = s.karte, t = K[c.art] && K[c.art][c.i]; return c.text ? c.text : c.art === 'alle' ? 'Alle, ' + t : c.art === 'eher' ? 'Wer von euch ' + t.replace('… ', '') : t; };
  function karte() {
    const c = s.karte; if (!c) return ''; const a = ART[c.art], t = kartentext(), gross = ['wasserfall', 'becher', 'wasser', 'happy', 'slot'].includes(c.art);
    return `<div class="deckel neu" style="--f:${FARBE[c.art] || ({ wasser: '#2f86d6', wasserfall: '#2f86d6', becher: '#e4472f', happy: '#d6336c', slot: '#d6336c' }[c.art] || '#c4662a')}"><div class="kopf ${c.art === 'regel' ? 'dunkel' : ''}">${a.name}</div><div class="bildfeld">${Grafik.bild(c.art)}</div><div class="text ${gross ? 'lang' : ''}">${esc(t || a.kurz)}</div>${t ? `<div class="kurz">${c.von ? 'Ausgedacht von ' + esc(c.von) + '. ' : ''}${a.kurz}</div>` : ''}${c.uhr ? `<div class="uhr" data-uhr="${c.uhr}">10</div>` : ''}</div>`;
  }
  const personen = (l, a, mehr) => `<div class="personen">${l.map(p => `<button data-a="${a}" data-wen="${p.id}" class="person ${wahl.has(p.id) || (a === 'stimme' && stimme === p.id) ? 'gewaehlt' : ''}">${fig(p)}<span>${esc(p.name)}</span></button>`).join('')}</div>`;
  function ergebnis() {
    const e = s.ergebnis, sl = e.slot, prost = e.trinken.some(t => t.n) || e.trinken.length, zk = t => t.n && !t.zock && t.n < R.HOECHST && rolle === 'geraet' ? taste('zocken', 'Doppelt oder nichts', 'mini', `data-wen="${t.id}"`) : '', l = e.trinken.map(t => ({ ...t, p: wer(t.id) })).filter(t => t.p), z = e.zaehlung;
    const balken = z ? `<div class="balken">${s.leute.filter(p => z[p.id]).sort((a, b) => z[b.id] - z[a.id]).slice(0, 6).map(p => `<div>${fig(p)}<span>${esc(p.name)}</span><i style="--n:${z[p.id] / s.leute.length}"></i><b>${z[p.id]}</b></div>`).join('')}</div>` : '';
    return `<div class="deckel erg neu" style="--f:${sl ? '#d6336c' : l.length ? '#e4472f' : '#35a058'}"><div class="kopf">${sl ? 'Spielautomat' + (sl.risiko ? ', Risiko' : '') : l.length ? 'Prost!' : 'Trocken geblieben'}</div>${sl ? walzen(sl) : l.length ? '' : `<div class="bildfeld jub">${fig(dran(), 'mittel', 'jubel')}</div>`}${l.length ? `<div class="trinker">${l.map((t, i) => `<div style="--i:${i}">${fig(t.p, 'fig', i % 3 === 2 ? 'schwips' : 'prost')}<b>${esc(t.p.name)}</b><span>${t.n ? schluck(t.n, t.p) : 'trinkt nichts'}</span>${t.zock ? `<em class="zock ${t.zock}">${t.zock === 'gewonnen' ? 'Gerettet! ' + t.war + ' zum Verteilen' : 'Verzockt!'}</em>` : zk(t)}</div>`).join('')}</div>${sl || e.geschenk ? `<div class="kurz">${esc(e.text)}</div>` : ''}` : `<div class="text lang">${esc(e.text)}</div>`}${balken}</div>`;
  }
  const walzen = sl => `<div class="bandit"><div class="walzen">${sl.w.map((x, i) => `<div class="fensterchen"><div class="walze" style="--w:${i}">${[...R.WALZE, ...R.WALZE, ...R.WALZE].map(y => Grafik.symbol(y)).join('')}${Grafik.symbol(x)}</div></div>`).join('')}</div><i class="hebel"></i></div>`;
  // Knöpfe für die Person, die dran ist
  function knoepfe() {
    const p = s.phase, c = s.karte, a = c && c.art;
    if (p === 'wahl') return `<p class="frage">Welcher Stapel?</p><div class="stapel">${R.STAPEL.map(x => taste('wahl', ART[x].name, 'farbe ' + (x === 'regel' ? 'dunkel' : ''), `data-art="${x}" style="--f:${FARBE[x]}"`)).join('')}</div>`;
    if (p === 'ergebnis') return `<div class="${s.ergebnis.slot ? 'spaeter' : ''} voll">${taste('weiter', 'Weiter', 'haupt')}</div>`;
    if (a === 'slot') return taste('ziehen', 'Hebel ziehen', 'haupt riesig') + taste('risiko', 'Erhöhen: Gewinn und Strafe doppelt');
    if (a === 'regel') return taste('weiter', 'Regel gilt', 'haupt') + taste('regeltippen', 'Lieber selbst eine ausdenken', 'zart');
    if (p === 'abstimmung') return s.gestimmt.length ? taste('auswerten', 'Jetzt auswerten', 'zart') : '';
    if (p !== 'karte') return '';
    if (a === 'mut') return taste('geschafft', 'Geschafft, 1 Strich', 'haupt') + taste('trinke', 'Lieber trinken: ' + schluck(R.menge(s), dran()));
    const uhr = ['kategorie', 'wasserfall'].includes(a) ? taste('uhr', c.uhr ? 'Uhr neu starten' : '10 Sekunden starten', c.uhr ? 'zart' : a === 'wasserfall' ? 'haupt' : '') : '';
    if (['kategorie', 'becher'].includes(a) || (s.geraet && (a === 'eher' || a === 'alle'))) {
      const l = a === 'becher' ? s.leute.filter(q => !q.fern) : s.leute;
      return uhr + `<p class="frage">${a === 'eher' ? 'Auf drei zeigen alle auf jemanden. Wer trinkt?' : a === 'alle' ? 'Wen trifft es?' : a === 'becher' ? 'Wer hat als Letztes getroffen?' : 'Wer hat verloren?'}</p>${personen(l, 'waehlen')}${taste('verlierer', wahl.size ? und([...wahl].map(i => esc(wer(i).name))) + (wahl.size > 1 ? ' trinken' : ' trinkt') : a === 'alle' ? 'Niemanden' : 'Antippen, wer trinkt', 'haupt', wahl.size || a === 'alle' ? '' : 'disabled')}`;
    }
    return uhr + taste('weiter', a === 'ereignis' ? 'Alles klar' : a === 'regel' ? 'Regel gilt' : a === 'happy' ? 'Her mit den Würfeln' : 'Weiter', a === 'wasserfall' && !c.uhr ? 'zart' : 'haupt');
  }
  const gutText = n => (n === 1 ? '1 Schluck' : n + ' Schlucke');
  const wurfKnopf = () => schenkKnopf() + taste('wurf', s.happy ? 'Doppelt würfeln' : 'Würfeln', 'haupt riesig') + (dran().striche >= 2 ? taste('taxi', `Taxi rufen: ${R.TAXI} Felder extra für 2 Striche`, 'gelb') : '');

  const schenkKnopf = () => (dran().gut && !s.geschenkt ? taste('schenkwahl', gutText(Math.min(4, dran().gut)) + ' verteilen', 'pink') : '');
  const konto = p => (p.gut ? `<span class="gut" title="Schlucke zum Verteilen">${Grafik.symbol('bier')}${p.gut}</span>` : '');

  // ---------- Bildschirme ----------
  function malen() {
    if (!s) return;
    if (rolle === 'handy' && !ich()) return beitreten();
    if (s.phase === 'lobby') { brett = null; return lobby(); }
    return rolle === 'handy' ? handy() : tisch();
  }
  // Nur neu bauen, wenn sich etwas geändert hat, damit Eingaben und Bilder stehen bleiben
  const kartenKey = () => [s.zuege, s.phase === 'abstimmung' ? 'karte' : s.phase, s.karte && s.karte.art, s.karte && s.karte.i, !!(s.ergebnis && s.ergebnis.geschenk)].join();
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
  const happy = () => (s.happy ? `<div class="happy"><b>Happy Hour</b>noch ${s.happy === 1 ? '1 Zug' : s.happy + ' Züge'}: zwei Würfel, doppelte Schlucke</div>` : '');
  const platz = p => 1 + s.leute.filter(q => q.feld > p.feld).length;
  const regelText = () => s.regel ? `<div class="hausregel"><b>Hausregel</b>${esc(s.regel.text || K.regel[s.regel.i])}</div>` : '';
  const rang = () => [...s.leute].sort((a, b) => (b.id === s.sieger) - (a.id === s.sieger) || b.feld - a.feld || b.striche - a.striche);
  const endstand = () => `<ol class="rang ${s.leute.length > 6 ? 'zwei' : ''}">${rang().map(p => `<li>${fig(p)}<span>${esc(p.name)}</span>${striche(p.striche)}</li>`).join('')}</ol>`;
  function siegerText() { const p = wer(s.sieger); return p ? `<div class="sieger"><div class="buehne">${Grafik.kulisse(640, 300, 'ziel')}<div class="treppe">${rang().slice(0, 3).map((q, i) => `<div class="p${i + 1}">${fig(q, 'fig', i ? (i === 1 ? '' : 'schwips') : 'jubel')}<b>${i + 1}</b></div>`).join('')}</div>${ruhig ? '' : `<div class="konfetti">${Array.from({ length: 36 }, (_, i) => `<i style="left:${(i * 37) % 100}%;--d:${(i * 53) % 100 / 40}s;--t:${2.4 + (i * 29) % 100 / 60}s;--k:${['#ffb74a', '#e4472f', '#8a5cd6', '#35a058', '#59cfe0', '#f77fa8'][i % 6]}"></i>`).join('')}</div>`}</div><h2>${esc(p.name)} steht am Dönerstand!</h2></div>` : '<h2>Das Spiel ist vorbei</h2>'; }

  function handy() {
    app.className = 'handy spiel'; const p = ich(), d = dran(), my = binDran(), ph = s.phase; let m;
    if (ph === 'ende') m = `${siegerText()}${endstand()}${taste('nochmal', 'Noch eine Runde', 'haupt')}`;
    else if (ph === 'wurf') m = my ? `<div class="warten">${fig(p, 'gross', 'jubel')}<h2 class="dran">Du bist dran</h2></div>${wurfKnopf()}` : `<div class="warten">${fig(d, 'gross')}<h2>${esc(d.name)} ist dran</h2></div>`;
    else if (ph === 'wahl') m = my ? knoepfe() : `<div class="warten">${fig(d, 'gross')}<h2>${esc(d.name)} sucht einen Stapel aus</h2></div>`;
    else if (ph === 'ergebnis') { const t = s.ergebnis.trinken.find(t => t.id === id); m = (t ? `<div class="${s.ergebnis.slot ? 'spaeter' : ''} voll"><div class="du ${t.n ? '' : 'frei'}">${t.zock === 'verloren' ? 'Verzockt! ' : t.zock ? 'Gewonnen! ' : ''}Du trinkst <b>${t.n ? schluck(t.n, p) : 'nichts'}</b></div>${t.n && !t.zock && t.n < R.HOECHST ? taste('zocken', 'Doppelt oder nichts', 'pink') : ''}</div>` : '') + ergebnis() + (my ? knoepfe() : ''); }
    else if (ph === 'abstimmung') { const ja = s.karte.art === 'alle'; m = karte() + (ja ? `<div class="jn"><button data-a="stimme" data-wen="ja" class="taste ${stimme === 'ja' ? 'haupt' : ''}">Trifft auf mich zu</button><button data-a="stimme" data-wen="nein" class="taste ${stimme === 'nein' ? 'haupt' : ''}">Ich doch nicht</button></div>` : personen(s.leute, 'stimme')) + `<p class="klein mitte">${stimme ? 'Du kannst noch ändern. ' : ''}${s.gestimmt.length} von ${s.leute.length} haben abgestimmt</p>` + (my || chef() ? knoepfe() : ''); }
    else m = `${my || s.pause ? '' : `<p class="frage">${esc(d.name)} hat gezogen</p>`}${karte()}${my ? knoepfe() : ''}`;
    setze(`<header>${fig(p)}<div><b>${esc(p.name)}</b><span>Feld ${p.feld} von ${s.brett.length - 1}, Platz ${platz(p)}</span></div>${konto(p)}${striche(p.striche)}</header><div class="strecke" aria-hidden="true">${s.leute.filter(q => q !== p).map(q => `<i style="left:${q.feld / (s.brett.length - 1) * 100}%"></i>`).join('')}<div style="left:${p.feld / (s.brett.length - 1) * 100}%">${fig(p)}</div>${Figuren.svg(10, 'ziel')}</div>${happy()}<main>${m}</main>${ph === 'ende' ? '' : regelText()}<div id="hilfe"></div><footer>${taste('brett', 'Brett', 'zart')}${taste('regeln', 'Regeln', 'zart')}${taste('menue', 'Menü', 'zart')}</footer><div id="wuerfel"></div>`); app.classList.toggle('istdran', my && ph === 'wurf'); tick();
  }
  function tisch() {
    const letzteRunde = Math.max(...s.leute.map(p => p.feld)) >= s.brett.length - 8;
    const g = rolle === 'geraet', ph = s.phase, d = dran(); app.className = 'tv tisch' + (g ? ' geraet' : '');
    if (!$('#feld')) { bild = ''; app.innerHTML = `<div id="feld"><div id="brett"></div><div class="disco"><i></i><i></i><i></i><i></i></div><div id="wuerfel"></div><div id="karte"></div></div><aside id="seite"></aside>${g ? '' : '<button class="ecke" data-a="voll">Vollbild und Ton</button>'}`; brett = new Brett($('#brett')); }
    const l = s.leute;
    $('#seite').innerHTML = `${ph === 'ende' ? '' : `<div class="jetzt">${fig(d)}<div><small>Jetzt dran</small><b>${esc(d.name)}</b></div></div>${happy()}`}${g && ph === 'wurf' ? wurfKnopf() : ''}<div class="liste ${l.length > 7 ? 'voll' : ''}">${l.map((p, i) => `<div class="${i === s.dran && ph !== 'ende' ? 'an' : ''}">${fig(p)}<span>${esc(p.name)}</span>${konto(p)}${striche(p.striche)}</div>`).join('')}</div>${ph === 'ende' ? '' : regelText()}${g ? `<div class="reihe unten">${taste('regeln', 'Regeln', 'zart')}${taste('menue', 'Menü', 'zart')}</div>` : `<p class="raum">Mitspielen: <b>${s.code}</b></p>`}<div id="hilfe"></div>`;
    if (!brett.zeichnen(s)) brett.setzen(s);
    const k = $('#karte'); let m = '';
    if (ph === 'ende') m = `<div class="ende">${siegerText()}${endstand()}${g ? taste('nochmal', 'Noch eine Runde', 'haupt') : ''}</div>`;
    else if (ph === 'wahl') m = g ? knoepfe() : `<div class="deckel" style="--f:#1b1a17"><div class="kopf">Freie Wahl</div><div class="text lang">${esc(d.name)} sucht einen Stapel aus.</div></div>`;
    else if (ph === 'ergebnis') m = ergebnis() + (g ? knoepfe() : '');
    else if (ph === 'karte') m = karte() + (g ? knoepfe() : '');
    else if (ph === 'abstimmung') m = karte() + `<div class="wahllokal">${l.map(p => `<div class="${s.gestimmt.includes(p.id) ? 'da' : ''}">${fig(p)}</div>`).join('')}</div><p class="stand">${s.gestimmt.length} von ${l.length} haben am Handy abgestimmt</p>`;
    if (k.dataset.m !== m) { const neu = kartenKey(); k.classList.toggle('still', k.dataset.k === neu); k.dataset.k = neu; k.dataset.m = m; k.innerHTML = m; }
    k.classList.toggle('an', !!m); k.classList.toggle('dicht', ph === 'ende'); tick();
    if (letzteRunde && ph !== 'ende' && letzte !== s.code) { letzte = s.code; banner('Endspurt!', 'Der Döner ist schon zu riechen'); }
  }

  // ---------- Uhr und Hilfe, wenn jemand schläft ----------
  function tick() {
    const u = $('[data-uhr]'); if (u) { const r = Math.ceil((u.dataset.uhr - N.jetzt()) / 1000); const neu = r > 0 ? String(Math.min(10, r)) : 'Stopp!'; if (u.textContent !== neu) { u.textContent = neu; if (rolle !== 'handy' || binDran()) FX.ton(r > 0 ? 'tick' : r > -2 ? 'gong' : ''); } u.classList.toggle('aus', r <= 0); }
    const h = $('#hilfe'); if (h && s && rolle === 'handy') { const zeig = !binDran() && !['lobby', 'ende'].includes(s.phase) && (N.jetzt() - s.seit > 46000); if (zeig !== !!h.firstChild) h.innerHTML = zeig ? taste('ueberspringen', esc(dran().name) + ' überspringen', 'zart') : ''; }
  }
  setInterval(tick, 200);

  // ---------- Knöpfe ----------
  const tun = (b, el) => sicher(() => N.tun(Object.assign({ stand: (alt || s).nr }, rolle === 'geraet' ? { fuer: (['start', 'raus', 'minuten', 'nochmal', 'einstellen'].includes(b.a) ? s.leute[0] : dran() || s.leute[0]).id } : {}, b)), el);
  function klick(e) {
    const el = e.target.closest('[data-a]'); if (!el) return; const a = el.dataset.a, d = el.dataset; if (!s) { if (a === 'zu') zu(); return; }
    if (a === 'heim' || a === 'startseite') { zu(); if (rolle !== 'geraet') history.replaceState(null, '', location.pathname); return startseite(); }
    if (a === 'voll') { const D = document, f = D.documentElement; return D.fullscreenElement ? D.exitFullscreen() : (f.requestFullscreen || f.webkitRequestFullscreen || (() => melden('Hier geht kein Vollbild. Leg die Seite auf den Home-Bildschirm.'))).call(f); }
    if (a === 'zu') return zu();
    if (a === 'ton') { N.merken({ ton: N.ich.ton === false }); FX.stellen({ ton: N.ich.ton !== false }); FX.ton('gut'); return auf(menue()); }
    if (a === 'ruhe') { ruhig = !ruhig; N.merken({ ruhig }); document.body.classList.toggle('ruhig', ruhig); FX.stellen({ ruhig }); bild = ''; malen(); return zu(); }
    if (a === 'teilen') { const t = { title: 'Kneipentour', text: 'Komm in die Runde! Code ' + s.code, url: link() }; return navigator.share ? navigator.share(t).catch(() => {}) : navigator.clipboard.writeText(link()).then(() => melden('Link kopiert'), () => melden(link())); }
    if (a === 'brett') { auf('<div id="brettgross"></div>', 'weit'); return new Brett($('#brettgross')).zeichnen(s); }
    if (a === 'regeln') return auf(regeln());
    if (a === 'menue') return auf(menue());
    if (a === 'waehlen') { wahl.has(d.wen) ? wahl.delete(d.wen) : wahl.add(d.wen); if (rolle === 'geraet') { const y = $('#karte').scrollTop; malen(); $('#karte').scrollTop = y; } else malen(); return; }
    if (a === 'minuten' || a === 'schluck') return tun({ a: 'einstellen', [a]: +d.v }, el);
    if (a === 'taxi') return tun({ a: 'wurf', taxi: true }, el);
    if (a === 'risiko') return tun({ a: 'ziehen', risiko: true }, el);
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
    const f = { ...FARBE, ereignis: '#c4662a' }, vor = { alle: 'Alle, ', eher: 'Wer von euch ' }, teil = a => `<section style="--f:${f[a]}"><h3 class="${a === 'regel' ? 'dunkel' : ''}">${ART[a].name}<small>${K[a].length} Karten</small></h3><p>${ART[a].kurz}</p><ul>${K[a].map(t => `<li>${esc((vor[a] || '') + t.replace('… ', ''))}</li>`).join('')}</ul></section>`;
    const n = Object.values(K).reduce((x, y) => x + y.length, 0), feld = (a, c) => `<li><b>${ART[a].name}</b> ${ART[a].kurz}</li>`;
    return `<h2>Alle Karten</h2><p>${n} Karten in ${Object.keys(K).length} Stapeln, dazu Sonderfelder und Überraschungen.</p><div class="alle">${R.STAPEL.map(teil).join('')}${teil('ereignis')}
      <section style="--f:#d6336c"><h3>Spielautomat</h3><p>Drei gleiche Symbole bringen:</p><ul>${Karten.SLOT.map(([a, t]) => `<li class="mitbild">${Grafik.symbol(a)}${t}</li>`).join('')}<li>Ein Paar: 1 Schluck zum Verteilen</li><li>Niete: 1 Schluck trinken</li><li>Erhöhen: alles doppelt, bei Gewinn und Strafe</li></ul></section>
      <section style="--f:#2f86d6"><h3>Sonderfelder</h3><ul>${feld('wasserfall')}${feld('becher')}<li><b>Kneipe</b> Wer genau dort hält, bekommt 1 Strich.</li></ul></section>
      <section style="--f:#8a5cd6"><h3>Überraschungen</h3><ul>${feld('happy')}${feld('wasser')}<li><b>Freie Wahl</b> Zeigt der bunte Würfel Schwarz, suchst du den Stapel aus.</li></ul></section>
      <section style="--f:#35a058"><h3>Striche und Schlucke</h3><ul><li><b>Taxi</b> 2 Striche bringen dich 3 Felder weiter.</li><li><b>Doppelt oder nichts</b> Musst du trinken, kannst du zocken. Gewinnst du, trinkst du nichts und darfst die Schlucke verteilen. Verlierst du, wird es doppelt, höchstens ${R.HOECHST}.</li><li><b>Verteilen</b> Vor deinem Wurf gibst du bis zu 4 gesammelte Schlucke an eine Person weiter.</li></ul></section></div>`;
  }
  const regeln = () => `<h2>So geht’s</h2>${taste('karten', 'Alle Karten ansehen')}<p>Wer zuerst beim Döner ankommt, gewinnt. Du würfelst mit zwei Würfeln: Der weiße sagt, wie weit du gehst, der bunte, von welchem Stapel du ziehst.</p><dl>${R.FARBEN.map(f => `<dt style="--f:${FARBE[f]}">${ART[f].name}</dt><dd>${ART[f].kurz}</dd>`).join('')}<dt style="--f:#c4662a">Sonderfelder</dt><dd>Spielautomat, Wasserfall, Becherwurf und Unterwegs. Hier zählt der bunte Würfel nicht.</dd></dl><p><b>Striche</b> bekommst du für geschaffte Mutproben und wenn du genau an einer Kneipe hältst. Für 2 Striche kommt ein Taxi: 3 Felder extra.</p><p><b>Zocken:</b> Musst du trinken, kannst du auf „Doppelt oder nichts“ gehen. Gewonnene Schlucke verteilst du vor deinem Wurf an andere. Es geht nur um Striche und Schlucke, nie um Geld.</p><p><b>Happy Hour</b> kommt ab und zu überraschend: eine Runde lang zwei weiße Würfel und doppelte Schlucke, höchstens 4.</p><p>Zwischendurch gibt es Wasserrunden. Aussetzen ist immer erlaubt.</p>`;
  const menue = () => { const p = ich(), g = rolle === 'geraet', c = chef(); return `<h2>Menü</h2>${s.phase !== 'ende' ? taste('eigene', 'Eigene Regeln') : ''}${p && !g ? taste('ohne', p.ohne ? 'Wieder mit Alkohol' : 'Ab jetzt alkoholfrei') : ''}${taste('ton', N.ich.ton === false ? 'Ton einschalten' : 'Ton ausschalten', 'zart')}${taste('ruhe', ruhig ? 'Bewegungen einschalten' : 'Bewegungen ausschalten (Sparmodus)', 'zart')}${c && s.phase !== 'ende' ? taste('ueberspringen', 'Diesen Zug überspringen') : ''}${c ? s.leute.filter(q => g || q.id !== id).map(q => taste('raus', esc(q.name) + ' herausnehmen', 'zart', `data-wen="${q.id}"`)).join('') : ''}${g ? taste('neuesspiel', 'Spiel beenden und löschen', 'zart') : taste('teilen', 'Link an Freunde schicken') + taste('gehen', 'Spiel verlassen', 'zart')}`; };

  let gr; addEventListener('resize', () => { clearTimeout(gr); gr = setTimeout(() => { if (brett && s && s.brett && !spielt) brett.zeichnen(s); }, 200); });
  if ('serviceWorker' in navigator && !NUR_GERAET && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
  const q = new URLSearchParams(location.search), c = (q.get('r') || '').toUpperCase().slice(0, 4);
  startseite(c); if (c && !NUR_GERAET) sicher(() => rein(c, q.has('tv') ? 'tv' : 'handy')); else if (NUR_GERAET && N.lokalerRaum()) sicher(() => rein(N.lokalerRaum(), 'geraet'));
})();
