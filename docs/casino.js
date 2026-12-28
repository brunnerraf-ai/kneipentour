/* Große Auftritte: Münzwurf, Gewinn, Verlust, Item-Szenen, Glücksrad und der Erklärfilm. Nur Anzeige, kennt keine Regeln. */
(function (root) {
  'use strict';
  const G = root.Grafik, FX = root.FX, F = root.Figuren, warte = ms => new Promise(ok => setTimeout(ok, ms)), esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  let ruhig = false, jetzt = null;
  function szene(k, html, ms) {
    if (jetzt) jetzt.remove(); const e = document.createElement('div'); e.className = 'szene ' + k; e.innerHTML = html; document.body.append(e); jetzt = e;
    return new Promise(ok => { const weg = () => { if (!e.isConnected) return ok(); e.classList.add('raus'); setTimeout(() => { e.remove(); if (jetzt === e) jetzt = null; ok(); }, 260); }; e.onclick = weg; setTimeout(weg, ms); });
  }
  const strahlen = '<i class="strahlen"></i>';
  const gewinn = (t, u, ms) => { FX.korken(80); FX.feuerwerk(4); FX.ton('jackpot'); return szene('gewinn', `${strahlen}<div class="wort" style="--l:${Math.max(7, t.length)}"><b>${esc(t)}</b><span>${esc(u || '')}</span></div>`, ms || 4800); };
  // Zersprungenes Glas, Regenwolke, das Wort kippt weg
  const verlust = (t, u, ms) => { FX.wackeln(); FX.ton('pech'); FX.regen(); return szene('verlust', `<svg class="riss" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M50 42 38 20 44 0M50 42 70 24 66 8 78 0M50 42 82 46 100 38M50 42 74 66 70 84 82 100M50 42 44 70 52 100M50 42 24 60 12 88 0 92M50 42 20 36 0 44M38 20 22 12 0 14M70 24 88 20 100 6M74 66 92 72 100 86M24 60 8 58 0 66M60 34 66 50 56 56 42 54 38 40 46 32z"/></svg><svg class="wolke" viewBox="0 0 160 90"><path d="M34 78q-26 0-26-22t24-22q4-26 32-26 22 0 30 18 6-4 14-4 20 0 22 20 22 2 22 18t-24 18z" fill="#5b6b78" stroke="#1b1a17" stroke-width="6"/><circle cx="62" cy="50" r="5" fill="#1b1a17"/><circle cx="92" cy="50" r="5" fill="#1b1a17"/><path d="M64 68q13-11 26 0" fill="none" stroke="#1b1a17" stroke-width="5" stroke-linecap="round"/></svg><div class="wort" style="--l:${Math.max(7, t.length)}"><b>${esc(t)}</b><span>${esc(u || '')}</span></div>`, ms || 4800); };
  const korken = (t, f) => { let d = ''; for (let i = 0; i <= 42; i++) { const w = i / 42 * Math.PI * 2, r = i % 2 ? 96 : 84; d += (i ? 'L' : 'M') + (100 + Math.cos(w) * r).toFixed(1) + ' ' + (100 + Math.sin(w) * r).toFixed(1); } return `<svg viewBox="0 0 200 200"><path d="${d}z" fill="${f}" stroke="#1b1a17" stroke-width="6" stroke-linejoin="round"/><circle cx="100" cy="100" r="66" fill="#fff8e6" stroke="#1b1a17" stroke-width="5"/><text x="100" y="${t.length > 3 ? 112 : 124}" text-anchor="middle" style="font:400 ${t.length > 3 ? 30 : 64}px Schild;fill:#1b1a17">${t}</text></svg>`; };
  // Doppelt oder nichts: ein riesiger Kronkorken entscheidet
  async function muenze(name, figur, sieg, n, neu) {
    FX.ton('wirbel'); const p = szene('wurfszene', `<div class="spot"></div><p>${F.svg(figur, 'mittel', 'jubel')}<b>${esc(name)}</b> zockt um ${n} ${n === 1 ? 'Schluck' : 'Schlucke'}</p><div class="flug"><div class="dreher ${sieg ? 'ja' : 'nein'}"><div class="vorn">${korken('Nichts', '#35a058')}</div><div class="hinten">${korken('×2', '#e4472f')}</div></div></div><i class="schatten"></i>`, 4300);
    await warte(ruhig ? 900 : 2450); FX.ton('landen'); FX.leuchten(); await p;
    return sieg ? gewinn('Gerettet!', n === 1 ? '1 Schluck zum Verteilen' : n + ' Schlucke zum Verteilen') : verlust('Verzockt!', 'Jetzt sind es ' + neu + ' Schlucke');
  }
  const TON = { schild: 'stempel', umleitung: 'wusch', kumpel: 'prost', banane: 'rutsch', klaue: 'wusch', doppel: 'wuerfel', spiegel: 'stempel', halbe: 'gut', flasche: 'rad', amor: 'wusch', tausch: 'wusch', scooter: 'hupe' };
  // Item in zwei Akten: erst wer was spielt, dann was damit passiert
  let kette = Promise.resolve(), offen = 0;
  const reihe = f => { offen++; kette = kette.then(f).catch(() => {}).finally(() => { offen--; }); return kette; };
  const mensch = (p, k, w) => (p ? `<div class="mensch ${k}">${F.svg(p.figur, 'fig', w)}<b>${esc(p.name)}</b></div>` : '');
  const glaeser = n => `<div class="ladung">${Array.from({ length: Math.max(1, Math.min(5, n)) }, (_, i) => `<i style="--i:${i}">${G.symbol('bier')}</i>`).join('')}<em>${n === 1 ? '1 Schluck' : n + ' Schlucke'}</em></div>`;
  const itemSzene = o => reihe(async () => {
    const { was: w, von, wen, mit, n } = o, name = root.Karten.ITEM[w].name; let weiter = false; FX.ton('gong'); FX.sterne(innerWidth / 2, innerHeight * .4);
    await szene('akt1', `${strahlen}<p class="wer1">${esc(von.name)} spielt ein Item</p><div class="spielt">${mensch(von, 'gross1', 'jubel')}<div class="spielkarte">${G.item(w)}<b>${name}</b></div></div>`, 3400);
    FX.ton(TON[w]); const mitte = { schild: `${mensch(von, 'links', 'jubel')}<div class="wand">${G.item('schild')}</div><div class="bahn prallt">${glaeser(n)}</div>`, umleitung: `${mensch(von, 'links', 'jubel')}<div class="wegweiser">${G.item('umleitung')}</div><div class="bahn fliegt">${glaeser(n)}</div>${mensch(wen, 'rechts treffer', 'schwips')}`, kumpel: `${mensch(von, 'links zieht', 'prost')}<div class="wegweiser schellen">${G.item('kumpel')}</div>${mensch(wen, 'rechts gezogen', 'prost')}`, banane: `${mensch(von, 'links', 'jubel')}<div class="bahn fliegt">${`<div class="ladung einzeln">${G.item('banane')}</div>`}</div>${mensch(wen, 'rechts rutscher', 'schwips')}`, klaue: `${mensch(von, 'links', 'jubel')}<div class="bahn greift"><div class="ladung einzeln">${G.item('klaue')}</div></div>${mensch(wen, 'rechts treffer', '')}`, doppel: `${mensch(von, 'links', 'jubel')}<div class="wegweiser huepft">${G.item('doppel')}</div>`, halbe: `${mensch(von, 'links', 'jubel')}<div class="wegweiser huepft">${G.item('halbe')}</div>`, spiegel: `${mensch(von, 'links', 'jubel')}<div class="wegweiser">${G.item('spiegel')}</div><div class="bahn fliegt">${glaeser(n)}</div>${mensch(wen, 'rechts treffer', 'schwips')}`, flasche: `${mensch(von, 'links', 'jubel')}<div class="wegweiser kreisel">${G.item('flasche')}</div>${mensch(wen, 'rechts treffer', 'schwips')}`, amor: `${mensch(wen, 'links zieht', 'prost')}<div class="wegweiser schellen">${G.item('amor')}</div>${mensch(mit, 'rechts gezogen', 'prost')}`, tausch: `${mensch(von, 'links tauschl', 'jubel')}<div class="wegweiser">${G.item('tausch')}</div>${mensch(wen, 'rechts tauschr', 'schwips')}`, scooter: `<div class="faehrt">${mensch(von, '', 'jubel')}${G.item('scooter')}</div>` }[w];
    const rechts = innerWidth * .5 + Math.min(innerWidth * .46, 600) * .620, y = innerHeight * .4;
    const t = setTimeout(() => { if (weiter) return; if (w === 'schild') { FX.wackeln(); FX.sterne(innerWidth * .5, y); FX.ton('stempel'); } else if (wen) { FX.sterne(rechts, y); FX.wackeln(); FX.ton(w === 'banane' ? 'rutsch' : 'landen'); if (!['banane', 'klaue', 'tausch'].includes(w)) FX.platsch(['kumpel', 'amor'].includes(w) ? innerWidth / 2 : rechts, y); } }, 1750);
    await szene('akt2 ' + w, `<div class="duell">${mitte}</div><div class="wort klein2" style="--l:${Math.max(9, o.titel.length)}"><b>${esc(o.titel)}</b><span>${esc(o.text)}</span></div>`, 5600); weiter = true; clearTimeout(t);
  });
  // Eine Hausregel wurde beschlossen: groß verkünden
  const regel = (text, von, strafe, ms) => reihe(async () => { FX.ton('fanfare'); FX.konfetti(); setTimeout(() => { FX.wackeln(); FX.ton('stempel'); }, 550); await szene('verkuendet', `${strahlen}<div class="stempel">Neue Regel!</div><div class="grosstafel"><p>${esc(text)}</p></div><p class="unter">${von ? 'Ausgedacht von ' + esc(von) + '. ' : ''}Gilt ab jetzt für alle. Wer sie bricht, trinkt ${esc(strafe)}.</p>`, ms); });
  const item = (w, titel, text) => { FX.ton(TON[w]); if (w === 'schild') FX.wackeln(); FX.sterne(innerWidth / 2, innerHeight * .42); return szene('itemszene ' + w, `${strahlen}<div class="gross">${G.item(w)}</div><div class="wort" style="--l:${Math.max(7, titel.length)}"><b>${esc(titel)}</b><span>${esc(text)}</span></div>`, 4800); };
  // Glücksrad: Feld 0 gewinnt und bleibt oben stehen
  function rad(i) {
    const R = root.Karten.RAD, n = 8, f = ['#e4472f', '#ffb74a', '#2f86d6', '#fff8e6', '#d6336c', '#35a058', '#8a5cd6', '#59cfe0'], l = [i]; for (let k = 1; k < n; k++) l.push((i + k * 5) % R.length);
    const pt = w => `${(100 + Math.sin(w) * 88).toFixed(2)} ${(100 - Math.cos(w) * 88).toFixed(2)}`, a = Math.PI / n;
    return `<div class="rad"><svg class="scheibe" viewBox="0 0 200 200"><circle cx="100" cy="100" r="97" fill="#1b1a17"/>${l.map((x, k) => { const w = k * 2 * a; return `<path d="M100 100L${pt(w - a)}A88 88 0 0 1 ${pt(w + a)}z" fill="${f[k]}" stroke="#1b1a17" stroke-width="2.500"/><text transform="rotate(${k * 360 / n} 100 100) translate(100 17) rotate(90)" dominant-baseline="central" style="font:700 ${R[x].length > 9 ? 9.500 : 12}px Text;fill:#1b1a17">${R[x]}</text>`; }).join('')}${Array.from({ length: 16 }, (_, k) => `<circle cx="${100 + Math.sin(k * Math.PI / 8) * 92.500}" cy="${100 - Math.cos(k * Math.PI / 8) * 92.500}" r="3" fill="${k % 2 ? '#fff8e6' : '#ffd24a'}"/>`).join('')}<circle cx="100" cy="100" r="17" fill="#fff8e6" stroke="#1b1a17" stroke-width="5"/></svg><svg class="zeiger" viewBox="0 0 40 44"><path d="M4 4h32L20 40z" fill="#ffd24a" stroke="#1b1a17" stroke-width="5" stroke-linejoin="round"/></svg></div>`;
  }

  // ---------- Erklärfilm: 8 Bilder, je 6 Sekunden, Tippen blättert weiter, ein Satz pro Bild ----------
  const deckel = (x, f) => `<i class="feld" style="left:${x}%;background:${f}"></i>`, karte = (k, t, f, i) => `<div class="fkarte" style="--i:${i};--f:${f}"><b>${t}</b>${G.bild(k)}</div>`;
  const BILD = [
    ['Es gibt nur EINEN Döner', 'Wer zuerst da ist, gewinnt.', () => `${strahlen}<div class="fdoener">${F.svg(10, 'riesenfig', 'jubel')}</div><div class="flaeufer">${[0, 2, 7, 1].map((f, i) => `<div style="--i:${i}">${F.svg(f, 'fig', 'jubel')}</div>`).join('')}</div>`, () => { FX.ton('fanfare'); }],
    ['Würfeln und laufen', 'Weiß: wie weit. Bunt: welche Karte.', kub => `<div class="fwuerfel">${kub}</div><div class="fweg">${[8, 29, 50, 71, 92].map((x, i) => deckel(x, ['#f3e6c8', '#f0b429', '#f3e6c8', '#d6336c', '#2f86d6'][i])).join('')}<div class="fspringer">${F.svg(0, 'fig')}</div></div>`, () => { FX.ton('wuerfel'); [1500, 1850, 2200].forEach(t => setTimeout(() => FX.ton('hop'), t)); }],
    ['Karte ziehen', 'Machen oder trinken.', () => `<div class="ffaecher">${karte('regel', 'Hausregel', '#f0b429', 0)}${karte('kategorie', 'Kategorie', '#2f86d6', 1)}${karte('eher', 'Wer eher?', '#8a5cd6', 2)}${karte('mut', 'Mutprobe', '#e4472f', 3)}</div>`, () => { FX.ton('wusch'); setTimeout(() => FX.feuer(), 900); }],
    ['Das Glücksrad wählt', 'Trägst du Rot? Dann trinkst du.', () => rad(1), () => FX.ton('rad')],
    ['Striche sammeln', '2 Striche rufen ein Taxi: 3 Felder extra.', () => `<svg class="fstriche" viewBox="0 0 130 80">${[0, 1, 2, 3].map(i => `<path style="--i:${i}" d="M${22 + i * 22} 10v60"/>`).join('')}<path style="--i:4" d="M6 58 104 22"/></svg>`, () => { [300, 600, 900, 1200, 1500].forEach(t => setTimeout(() => FX.ton('tick'), t)); setTimeout(() => FX.taxi(), 1500); }],
    ['Doppelt oder nichts', 'Zock dich raus, oder trink das Doppelte.', () => `<div class="flug"><div class="dreher ja"><div class="vorn">${korken('Nichts', '#35a058')}</div><div class="hinten">${korken('×2', '#e4472f')}</div></div></div>`, () => { FX.ton('wirbel'); setTimeout(() => { FX.korken(60); FX.ton('gut'); }, 2400); }],
    ['Items einsetzen', 'Blocken, umleiten, klauen.', () => `<div class="fitems">${['schild', 'umleitung', 'banane', 'klaue'].map((w, i) => `<div style="--i:${i}">${G.item(w)}<b>${root.Karten.ITEM[w].name}</b></div>`).join('')}</div>`, () => { [150, 450, 750, 1050].forEach((t, i) => setTimeout(() => FX.ton(['stempel', 'wusch', 'rutsch', 'wusch'][i]), t)); }],
    ['Der Sieger regiert', 'Wer den Döner hat, erlässt ein Gesetz.', () => `${strahlen}<div class="fkoenig">${G.krone()}${F.svg(7, 'riesenfig', 'jubel')}</div>`, () => { FX.konfetti(); FX.feuerwerk(3); FX.ton('jackpot'); }]
  ];
  let film = null;
  function filmStart(kubus) {
    if (film) return film.fertig; const e = document.createElement('div'); e.id = 'film'; let nr = -1, uhr = 0, ende; const fertig = new Promise(ok => { ende = ok; });
    e.innerHTML = `<div class="fbalken">${BILD.map(() => '<i><u></u></i>').join('')}</div><button class="fweiter" type="button">Überspringen</button><div class="fbuehne"></div>`; const text = document.createElement('div'); text.className = 'ftext'; document.body.append(text); document.body.classList.add('imfilm');
    const zu = () => { clearTimeout(uhr); e.remove(); text.remove(); document.body.classList.remove('imfilm'); film = null; ende(); }, vor = () => {
      nr++; clearTimeout(uhr); if (nr >= BILD.length) return zu();
      const [t, u, b, f] = BILD[nr]; e.querySelector('.fbuehne').innerHTML = `<div class="fbild b${nr}">${b(nr === 1 ? kubus : '')}</div>`; text.innerHTML = `<h2>${t}</h2><p>${u}</p><small>Tippen für weiter</small>`;
      e.querySelectorAll('.fbalken i').forEach((x, i) => { x.className = i < nr ? 'voll1' : i === nr ? 'laeuft1' : ''; }); f(); uhr = setTimeout(vor, 6000);
    };
    e.onclick = x => (x.target.closest('.fweiter') ? zu() : vor()); text.onclick = vor; document.body.append(e); film = { zu, fertig }; vor(); return fertig;
  }
  // ---------- Werbepause: Ansage, Film, Dank ----------
  let spot = null;
  const spotLaden = () => spot || (spot = (async () => { if (root.WERBUNG) { const b = atob(root.WERBUNG), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return new Blob([u], { type: 'video/mp4' }); } const a = await fetch(Math.max(innerWidth, innerHeight) > 1000 ? 'werbung.mp4' : 'werbung-klein.mp4'); if (!a.ok) throw new Error('Film ' + a.status); return a.blob(); })().catch(() => { spot = null; return null; }));
  const balken = '<div class="testbild">' + ['#f3e6c8', '#f0b429', '#17a2a2', '#35a058', '#d6336c', '#e4472f', '#2f6bd6'].map(f => `<i style="background:${f}"></i>`).join('') + '</div>';
  const werbung = laut => reihe(async () => {
    const e = document.createElement('div'); e.id = 'werbung'; e.innerHTML = `${balken}<div class="ansage"><b>Werbepause</b></div>`; if (jetzt) jetzt.remove(); document.body.append(e);
    try {
      FX.ton('gong'); setTimeout(() => FX.ton('fanfare'), 500); const film = spotLaden(), dauer = warte(3600), b = await Promise.race([film, warte(9000).then(() => null)]); await dauer;
      if (b) {
        const u = URL.createObjectURL(b), spur = laut ? await FX.spur(b) : null; let stopp = () => {};
        e.innerHTML = balken + '<div class="glotze"><video muted playsinline></video></div><button type="button" class="wweiter" hidden>Überspringen</button>';
        const v = e.querySelector('video'), k = e.querySelector('.wweiter'); v.muted = true;
        await new Promise(ok => {
          const notaus = setTimeout(ok, 26000), fertig = () => { clearTimeout(notaus); ok(); }; let ersatz = !root.WERBUNG;
          v.onended = fertig; v.onerror = () => { if (ersatz) return fertig(); ersatz = true; v.src = 'data:video/mp4;base64,' + root.WERBUNG; v.play().catch(() => {}); };
          v.onplaying = () => { stopp(); stopp = FX.abspielen(spur, v.currentTime); }; v.onwaiting = () => stopp();
          k.onclick = fertig; v.onclick = () => { if (v.paused) v.play().catch(() => {}); }; setTimeout(() => { k.hidden = false; }, 5000);
          v.src = u; v.play().catch(() => { k.hidden = false; });
        });
        stopp(); v.pause(); URL.revokeObjectURL(u);
      }
      e.innerHTML = `${balken}<div class="ansage dank"><b>Danke fürs Zuschauen!</b><span>Bei Interesse melden Sie sich.</span></div>`; FX.ton('gut'); await warte(4500);
    } finally { e.remove(); }
  });
  root.Casino = { werbung, spotLaden, itemSzene, regel, frei: () => (offen ? kette : Promise.resolve()), gewinn, verlust, muenze: (...a) => reihe(() => muenze(...a)), item, rad, korken, film: filmStart, filmLaeuft: () => !!film, filmZu: () => film && film.zu(), stellen: o => { ruhig = !!o.ruhig; } };
})(globalThis);
