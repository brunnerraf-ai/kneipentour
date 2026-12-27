/* Anzeige: macht aus der Sicht des Servers die Bildschirme. Rollen: handy (spielt mit), tv (zeigt nur), geraet (alles auf einem). */
(function () {
  'use strict';
  const R = Regeln, N = Netz, { K, ART } = Karten, $ = (s, e) => (e || document).querySelector(s), app = $('#app'), warte = ms => new Promise(ok => setTimeout(ok, ms));
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches, WURF = ruhig ? 500 : 1300, HOP = ruhig ? 90 : 240, NUR_GERAET = !!window.NUR_GERAET;
  let rolle = null, s = null, id = null, stimme = null, alt = null, spielt = false, brett = null, wahl = new Set(), kartenNr = -1, bild = '';

  const fig = (p, k) => Figuren.svg(p.figur, k), leute = () => s.leute, wer = i => s.leute.find(p => p.id === i), dran = () => s.leute[s.dran], ich = () => wer(id), chef = () => rolle === 'geraet' || (s.leute[0] && s.leute[0].id === id), binDran = () => rolle === 'geraet' || (rolle === 'handy' && dran() && dran().id === id);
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
    rolle = null; s = alt = null; brett = null; N.verlassen(); app.className = 'start';
    const weiter = N.ich.code && !NUR_GERAET ? `<button class="taste zart" data-s="zurueck">Zurück in Raum ${N.ich.code}</button>` : '';
    app.innerHTML = `<div class="schild"><h1>Kneipen<br>tour</h1><p>Von Zuhause bis zum Döner um 4 Uhr früh</p></div><div class="parade">${[0, 2, 7, 8, 10].map(i => Figuren.svg(i)).join('')}</div>
      ${NUR_GERAET ? '' : `${weiter}<form class="block" id="codeform"><label for="code">Raumcode vom Bildschirm</label><div class="reihe"><input id="code" maxlength="4" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="ABCD" value="${esc(code || '')}"><button class="taste haupt">Mitspielen</button></div><button type="button" class="nurtext" data-s="zuschauen">Dieses Gerät ist der Bildschirm (Tablet, Fernseher)</button></form>
      <button class="taste" data-s="neu">Neue Runde eröffnen</button>`}
      <button class="taste ${NUR_GERAET ? 'haupt' : ''}" data-s="geraet">${NUR_GERAET ? 'Losspielen' : 'Alles auf einem Gerät spielen'}</button>
      <p class="klein">Ab 18. Kein Spiel ist es wert, dass es jemandem schlecht geht: Jeder darf jederzeit aussetzen oder alkoholfrei spielen. Danach fährt niemand mehr.</p>
      <details class="klein"><summary>Schriften und Technik</summary>Bowlby One und Familjen Grotesk (SIL Open Font License). QR-Code: Kazuhiko Arase (MIT). Figuren, Karten und Grafik: eigene.</details>`;
    const c = $('#code'); if (c) c.oninput = () => { c.value = c.value.toUpperCase().replace(/[^A-Z0-9]/g, ''); };
    const f = $('#codeform'); if (f) f.onsubmit = e => { e.preventDefault(); if (c.value.length < 4) return melden('Der Code hat 4 Zeichen'); sicher(() => rein(c.value, 'handy'), $('button', f)); };
    app.onclick = e => {
      const b = e.target.closest('[data-s]'); if (!b) return; const a = b.dataset.s;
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
        alt = jetzt; if (rolle) malen(); if (s === jetzt) break;
      }
    } finally { spielt = false; }
  }
  async function wurfZeigen(j) {
    const z = j.zug, p = j.leute.find(q => q.id === z.wer); if (!p) return;
    const w = $('#wuerfel'); if (!w) return;
    const k = $('#karte'); if (k) k.classList.remove('an');
    if (brett) { const pos = {}; pos[p.id] = z.von; brett.setzen({ ...j }, pos); }
    w.innerHTML = `<div class="wurf"><p>${esc(p.name)}${z.taxi ? ' nimmt ein Taxi' : ' würfelt'}</p><div class="paar"><div class="w rollt">${wuerfelBild(z.zahl)}</div><div class="w rollt zwei">${farbBild(z.farbe)}</div></div><b class="nachher">${z.zahl}${z.taxi ? ' + ' + R.TAXI : ''} vor</b></div>`;
    w.classList.add('an'); await warte(WURF); w.firstChild.classList.add('da'); await warte(ruhig ? 300 : 650); w.classList.remove('an');
    if (brett) await brett.laufen(j, p.id, z.von, z.nach, HOP); else await warte((z.nach - z.von) * HOP);
    await warte(250);
  }

  // ---------- Karte ----------
  const kartentext = () => { const c = s.karte, t = K[c.art] && K[c.art][c.i]; return c.art === 'alle' ? 'Alle, ' + t : c.art === 'eher' ? 'Wer von euch ' + t.replace('… ', '') : t; };
  function karte() {
    const c = s.karte; if (!c) return ''; const a = ART[c.art], t = kartentext(), gross = ['wasserfall', 'becher', 'wasser'].includes(c.art);
    return `<div class="deckel" style="--f:${FARBE[c.art] || (c.art === 'wasser' ? '#2f86d6' : '#c4662a')}"><div class="kopf ${c.art === 'regel' ? 'dunkel' : ''}">${a.name}</div><div class="text ${gross ? 'lang' : ''}">${esc(t || a.kurz)}</div>${t ? `<div class="kurz">${a.kurz}</div>` : ''}${c.uhr ? `<div class="uhr" data-uhr="${c.uhr}">10</div>` : ''}</div>`;
  }
  const personen = (l, a, mehr) => `<div class="personen">${l.map(p => `<button data-a="${a}" data-wen="${p.id}" class="person ${wahl.has(p.id) || (a === 'stimme' && stimme === p.id) ? 'gewaehlt' : ''}">${fig(p)}<span>${esc(p.name)}</span></button>`).join('')}</div>`;
  function ergebnis() {
    const e = s.ergebnis, l = e.trinken.map(t => ({ ...t, p: wer(t.id) })).filter(t => t.p), z = e.zaehlung;
    const balken = z ? `<div class="balken">${s.leute.filter(p => z[p.id]).sort((a, b) => z[b.id] - z[a.id]).slice(0, 6).map(p => `<div>${fig(p)}<span>${esc(p.name)}</span><i style="--n:${z[p.id] / s.leute.length}"></i><b>${z[p.id]}</b></div>`).join('')}</div>` : '';
    return `<div class="deckel erg" style="--f:${l.length ? '#e4472f' : '#35a058'}"><div class="kopf">${l.length ? 'Prost!' : 'Trocken geblieben'}</div>${l.length ? `<div class="trinker">${l.map(t => `<div>${fig(t.p)}<b>${esc(t.p.name)}</b><span>${schluck(t.n, t.p)}</span></div>`).join('')}</div>` : `<div class="text lang">${esc(e.text)}</div>`}${balken}</div>`;
  }
  // Knöpfe für die Person, die dran ist
  function knoepfe() {
    const p = s.phase, c = s.karte, a = c && c.art;
    if (p === 'wahl') return `<p class="frage">Welcher Stapel?</p><div class="stapel">${R.STAPEL.map(x => taste('wahl', ART[x].name, 'farbe ' + (x === 'regel' ? 'dunkel' : ''), `data-art="${x}" style="--f:${FARBE[x]}"`)).join('')}</div>`;
    if (p === 'ergebnis') return taste('weiter', 'Weiter', 'haupt');
    if (p === 'abstimmung') return s.gestimmt.length ? taste('auswerten', 'Jetzt auswerten', 'zart') : '';
    if (p !== 'karte') return '';
    if (a === 'mut') return taste('geschafft', 'Geschafft, 1 Strich', 'haupt') + taste('trinke', 'Lieber trinken: ' + schluck(s.schluck, dran()));
    const uhr = ['kategorie', 'wasserfall'].includes(a) ? taste('uhr', c.uhr ? 'Uhr neu starten' : '10 Sekunden starten', c.uhr ? 'zart' : a === 'wasserfall' ? 'haupt' : '') : '';
    if (['kategorie', 'becher'].includes(a) || (s.geraet && (a === 'eher' || a === 'alle'))) {
      const l = a === 'becher' ? s.leute.filter(q => !q.fern) : s.leute;
      return uhr + `<p class="frage">${a === 'eher' ? 'Auf drei zeigen alle auf jemanden. Wer trinkt?' : a === 'alle' ? 'Wen trifft es?' : a === 'becher' ? 'Wer hat als Letztes getroffen?' : 'Wer hat verloren?'}</p>${personen(l, 'waehlen')}${taste('verlierer', wahl.size ? und([...wahl].map(i => esc(wer(i).name))) + (wahl.size > 1 ? ' trinken' : ' trinkt') : a === 'alle' ? 'Niemanden' : 'Antippen, wer trinkt', 'haupt', wahl.size || a === 'alle' ? '' : 'disabled')}`;
    }
    return uhr + taste('weiter', a === 'ereignis' ? 'Alles klar' : a === 'regel' ? 'Regel gilt' : 'Weiter', a === 'wasserfall' && !c.uhr ? 'zart' : 'haupt');
  }
  const wurfKnopf = () => taste('wurf', 'Würfeln', 'haupt riesig') + (dran().striche >= 2 ? taste('taxi', `Taxi rufen: ${R.TAXI} Felder extra für 2 Striche`, 'gelb') : '');

  // ---------- Bildschirme ----------
  function malen() {
    if (!s) return;
    if (rolle === 'handy' && !ich()) return beitreten();
    if (s.phase === 'lobby') { brett = null; return lobby(); }
    return rolle === 'handy' ? handy() : tisch();
  }
  // Nur neu bauen, wenn sich etwas geändert hat, damit Eingaben und Bilder stehen bleiben
  function setze(html) { if (html === bild) return false; bild = html; app.innerHTML = html; return true; }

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
  const einstellungen = () => `<div class="block"><label>Wie lange wollt ihr spielen?</label>${gruppe('minuten', [[30, '30 min'], [60, '1 Stunde'], [90, '1½ Std.']], s.minuten)}<label>Wie viel pro Strafe?</label>${gruppe('schluck', [[1, '1 Schluck'], [2, '2 Schlucke'], [3, '3 Schlucke']], s.schluck)}</div>`;
  const runde = (l, weg) => `<div class="runde">${l.map(p => `<div class="gast">${fig(p)}<span>${esc(p.name)}</span>${p.ohne ? '<small>alkoholfrei</small>' : p.fern ? '<small>online</small>' : ''}${weg && (rolle === 'geraet' || p.id !== id) ? `<button class="x" data-a="raus" data-wen="${p.id}" aria-label="${esc(p.name)} entfernen">×</button>` : ''}</div>`).join('')}</div>`;
  function qr() { const q = qrcode(0, 'M'); q.addData(link()); q.make(); return q.createSvgTag({ cellSize: 4, margin: 8, scalable: true }); }
  function lobby() {
    const l = s.leute, genug = l.length >= R.MIN;
    if (rolle === 'tv') { app.className = 'tv lobby'; setze(`<section class="tuer"><h1>Kneipen<br>tour</h1><div class="qr">${qr()}</div><p>Mit der Handykamera scannen oder Code eingeben</p><strong class="code">${s.code}</strong></section><section class="gaeste"><h2>${l.length ? l.length + ' von ' + R.MAX + ' am Tresen' : 'Der Tresen ist noch leer'}</h2>${runde(l)}<p class="hinweis">${genug ? esc(l[0].name) + ' startet das Spiel am Handy.' : 'Wer zuerst reinkommt, stellt die Runde ein und startet.'}</p></section><button class="ecke" data-a="voll">Vollbild</button>`); return; }
    if (rolle === 'geraet') {
      app.className = 'handy form'; const w = $('#name') ? $('#name').value : '';
      if (setze(`<header><b>Wer ist dabei?</b><span>${l.length} von ${R.MAX}</span></header>${runde(l, true)}${l.length < R.MAX ? personForm('Hinzufügen') : ''}${einstellungen()}${taste('start', genug ? 'Losziehen' : 'Mindestens 2 Leute eintragen', 'haupt riesig', genug ? '' : 'disabled')}${taste('heim', 'Zurück', 'zart')}`)) { formAn(); if (w && $('#name') && !l.some(p => p.name === w.trim())) $('#name').value = w; }
      return;
    }
    app.className = 'handy form';
    setze(`<header><b>Raum ${s.code}</b><span>${l.length} von ${R.MAX}</span></header>${runde(l, chef())}${taste('teilen', 'Link an Freunde schicken')}${chef() ? einstellungen() + taste('start', genug ? 'Losziehen' : 'Warte auf die anderen', 'haupt riesig', genug ? '' : 'disabled') : `<p class="frage">${esc(l[0].name)} startet gleich. Schau auf den großen Bildschirm.</p>`}${taste('gehen', 'Raum verlassen', 'zart')}`);
  }
  const platz = p => 1 + s.leute.filter(q => q.feld > p.feld).length;
  const regelText = () => s.regel ? `<div class="hausregel"><b>Hausregel</b>${esc(K.regel[s.regel.i])}</div>` : '';
  const rang = () => [...s.leute].sort((a, b) => (b.id === s.sieger) - (a.id === s.sieger) || b.feld - a.feld || b.striche - a.striche);
  const endstand = () => `<ol class="rang">${rang().map(p => `<li>${fig(p)}<span>${esc(p.name)}</span>${striche(p.striche)}</li>`).join('')}</ol>`;
  function siegerText() { const p = wer(s.sieger); return p ? `<div class="sieger">${fig(p, 'gross')}<h2>${esc(p.name)} steht am Dönerstand!</h2></div>` : '<h2>Das Spiel ist vorbei</h2>'; }

  function handy() {
    app.className = 'handy spiel'; const p = ich(), d = dran(), my = binDran(), ph = s.phase; let m;
    if (ph === 'ende') m = `${siegerText()}${endstand()}${taste('nochmal', 'Noch eine Runde', 'haupt')}`;
    else if (ph === 'wurf') m = my ? `<h2 class="dran">Du bist dran</h2>${wurfKnopf()}` : `<div class="warten">${fig(d, 'gross')}<h2>${esc(d.name)} ist dran</h2></div>`;
    else if (ph === 'wahl') m = my ? knoepfe() : `<div class="warten">${fig(d, 'gross')}<h2>${esc(d.name)} sucht einen Stapel aus</h2></div>`;
    else if (ph === 'ergebnis') { const t = s.ergebnis.trinken.find(t => t.id === id); m = (t ? `<div class="du">Du trinkst <b>${schluck(t.n, p)}</b></div>` : '') + ergebnis() + (my ? knoepfe() : ''); }
    else if (ph === 'abstimmung') { const ja = s.karte.art === 'alle'; m = karte() + (ja ? `<div class="jn"><button data-a="stimme" data-wen="ja" class="taste ${stimme === 'ja' ? 'haupt' : ''}">Trifft auf mich zu</button><button data-a="stimme" data-wen="nein" class="taste ${stimme === 'nein' ? 'haupt' : ''}">Ich doch nicht</button></div>` : personen(s.leute, 'stimme')) + `<p class="klein mitte">${stimme ? 'Du kannst noch ändern. ' : ''}${s.gestimmt.length} von ${s.leute.length} haben abgestimmt</p>` + (my || chef() ? knoepfe() : ''); }
    else m = `${my ? '' : `<p class="frage">${esc(d.name)} hat gezogen</p>`}${karte()}${my ? knoepfe() : ''}`;
    setze(`<header>${fig(p)}<div><b>${esc(p.name)}</b><span>Feld ${p.feld} von ${s.brett.length - 1}, Platz ${platz(p)}</span></div>${striche(p.striche)}</header><main>${m}</main>${ph === 'ende' ? '' : regelText()}<div id="hilfe"></div><footer>${taste('brett', 'Brett', 'zart')}${taste('regeln', 'Regeln', 'zart')}${taste('menue', 'Menü', 'zart')}</footer><div id="wuerfel"></div>`); tick();
  }
  function tisch() {
    const g = rolle === 'geraet', ph = s.phase, d = dran(); app.className = 'tv tisch' + (g ? ' geraet' : '');
    if (!$('#feld')) { bild = ''; app.innerHTML = `<div id="feld"><div id="brett"></div><div id="wuerfel"></div><div id="karte"></div></div><aside id="seite"></aside>${g ? '' : '<button class="ecke" data-a="voll">Vollbild</button>'}`; brett = new Brett($('#brett')); }
    const l = s.leute;
    $('#seite').innerHTML = `${ph === 'ende' ? '' : `<div class="jetzt">${fig(d)}<div><small>Jetzt dran</small><b>${esc(d.name)}</b></div></div>`}${g && ph === 'wurf' ? wurfKnopf() : ''}<div class="liste">${l.map((p, i) => `<div class="${i === s.dran && ph !== 'ende' ? 'an' : ''}">${fig(p)}<span>${esc(p.name)}</span>${striche(p.striche)}</div>`).join('')}</div>${regelText()}${g ? `<div class="reihe unten">${taste('regeln', 'Regeln', 'zart')}${taste('menue', 'Menü', 'zart')}</div>` : `<p class="raum">Mitspielen: <b>${s.code}</b></p>`}<div id="hilfe"></div>`;
    if (!brett.zeichnen(s)) brett.setzen(s);
    const k = $('#karte'); let m = '';
    if (ph === 'ende') m = `<div class="ende">${siegerText()}${endstand()}${g ? taste('nochmal', 'Noch eine Runde', 'haupt') : ''}</div>`;
    else if (ph === 'wahl') m = g ? knoepfe() : `<div class="deckel" style="--f:#1b1a17"><div class="kopf">Freie Wahl</div><div class="text lang">${esc(d.name)} sucht einen Stapel aus.</div></div>`;
    else if (ph === 'ergebnis') m = ergebnis() + (g ? knoepfe() : '');
    else if (ph === 'karte') m = karte() + (g ? knoepfe() : '');
    else if (ph === 'abstimmung') m = karte() + `<div class="wahllokal">${l.map(p => `<div class="${s.gestimmt.includes(p.id) ? 'da' : ''}">${fig(p)}</div>`).join('')}</div><p class="stand">${s.gestimmt.length} von ${l.length} haben am Handy abgestimmt</p>`;
    if (k.dataset.m !== m) { k.dataset.m = m; k.innerHTML = m; }
    k.classList.toggle('an', !!m); k.classList.toggle('dicht', ph === 'ende'); tick();
  }

  // ---------- Uhr und Hilfe, wenn jemand schläft ----------
  function tick() {
    const u = $('[data-uhr]'); if (u) { const r = Math.ceil((u.dataset.uhr - N.jetzt()) / 1000); u.textContent = r > 0 ? Math.min(10, r) : 'Stopp!'; u.classList.toggle('aus', r <= 0); }
    const h = $('#hilfe'); if (h && s && rolle === 'handy') { const zeig = !binDran() && !['lobby', 'ende'].includes(s.phase) && (N.jetzt() - s.seit > 46000); if (zeig !== !!h.firstChild) h.innerHTML = zeig ? taste('ueberspringen', esc(dran().name) + ' überspringen', 'zart') : ''; }
  }
  setInterval(tick, 200);

  // ---------- Knöpfe ----------
  const tun = (b, el) => sicher(() => N.tun(Object.assign({ stand: (alt || s).nr }, rolle === 'geraet' ? { fuer: (['start', 'raus', 'minuten', 'nochmal', 'einstellen'].includes(b.a) ? s.leute[0] : dran() || s.leute[0]).id } : {}, b)), el);
  function klick(e) {
    const el = e.target.closest('[data-a]'); if (!el || !s) return; const a = el.dataset.a, d = el.dataset;
    if (a === 'heim' || a === 'startseite') { zu(); if (rolle !== 'geraet') history.replaceState(null, '', location.pathname); return startseite(); }
    if (a === 'voll') { const D = document, f = D.documentElement; return D.fullscreenElement ? D.exitFullscreen() : (f.requestFullscreen || f.webkitRequestFullscreen || (() => melden('Hier geht kein Vollbild. Leg die Seite auf den Home-Bildschirm.'))).call(f); }
    if (a === 'zu') return zu();
    if (a === 'teilen') { const t = { title: 'Kneipentour', text: 'Komm in die Runde! Code ' + s.code, url: link() }; return navigator.share ? navigator.share(t).catch(() => {}) : navigator.clipboard.writeText(link()).then(() => melden('Link kopiert'), () => melden(link())); }
    if (a === 'brett') { auf('<div id="brettgross"></div>', 'weit'); return new Brett($('#brettgross')).zeichnen(s); }
    if (a === 'regeln') return auf(regeln());
    if (a === 'menue') return auf(menue());
    if (a === 'waehlen') { wahl.has(d.wen) ? wahl.delete(d.wen) : wahl.add(d.wen); if (rolle === 'geraet') { const y = $('#karte').scrollTop; malen(); $('#karte').scrollTop = y; } else malen(); return; }
    if (a === 'minuten' || a === 'schluck') return tun({ a: 'einstellen', [a]: +d.v }, el);
    if (a === 'taxi') return tun({ a: 'wurf', taxi: true }, el);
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
  function auf(h, k) { F.className = 'an ' + (k || ''); F.innerHTML = `<div class="innen">${h}${taste('zu', 'Schließen', 'haupt')}</div>`; }
  function zu() { F.className = ''; F.innerHTML = ''; }
  F.onclick = e => (e.target === F ? zu() : klick(e));
  const regeln = () => `<h2>So geht’s</h2><p>Wer zuerst beim Döner ankommt, gewinnt. Du würfelst mit zwei Würfeln: Der weiße sagt, wie weit du gehst, der bunte, von welchem Stapel du ziehst.</p><dl>${R.FARBEN.map(f => `<dt style="--f:${FARBE[f]}">${ART[f].name}</dt><dd>${ART[f].kurz}</dd>`).join('')}<dt style="--f:#c4662a">Sonderfelder</dt><dd>Wasserfall, Becherwurf und Unterwegs. Hier zählt der bunte Würfel nicht.</dd></dl><p><b>Striche</b> bekommst du für geschaffte Mutproben und wenn du genau an einer Kneipe hältst. Für 2 Striche kommt ein Taxi: 3 Felder extra.</p><p>Zwischendurch gibt es Wasserrunden. Aussetzen ist immer erlaubt.</p>`;
  const menue = () => { const p = ich(), g = rolle === 'geraet', c = chef(); return `<h2>Menü</h2>${p && !g ? taste('ohne', p.ohne ? 'Wieder mit Alkohol' : 'Ab jetzt alkoholfrei') : ''}${c && s.phase !== 'ende' ? taste('ueberspringen', 'Diesen Zug überspringen') : ''}${c ? s.leute.filter(q => g || q.id !== id).map(q => taste('raus', esc(q.name) + ' herausnehmen', 'zart', `data-wen="${q.id}"`)).join('') : ''}${g ? taste('neuesspiel', 'Spiel beenden und löschen', 'zart') : taste('teilen', 'Link an Freunde schicken') + taste('gehen', 'Spiel verlassen', 'zart')}`; };

  let gr; addEventListener('resize', () => { clearTimeout(gr); gr = setTimeout(() => { if (brett && s && s.brett && !spielt) brett.zeichnen(s); }, 200); });
  if ('serviceWorker' in navigator && !NUR_GERAET && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
  const q = new URLSearchParams(location.search), c = (q.get('r') || '').toUpperCase().slice(0, 4);
  startseite(c); if (c && !NUR_GERAET) sicher(() => rein(c, q.has('tv') ? 'tv' : 'handy')); else if (NUR_GERAET && N.lokalerRaum()) sicher(() => rein(N.lokalerRaum(), 'geraet'));
})();
