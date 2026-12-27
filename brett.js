/* Das Brett: eine nächtliche Straße in Kehren, Bierdeckel als Felder, Häuser dahinter.
   Die Straße ist ein stehendes Bild. Darüber liegen die Figuren als eigene Ebenen, nur sie bewegen sich. */
(function (root) {
  'use strict';
  const FARBE = { mut: '#e4472f', eher: '#8a5cd6', kategorie: '#2f86d6', alle: '#35a058', regel: '#f0b429', nie: '#17a2a2' }, G = () => root.Grafik;
  const Z = 'fill="none" stroke="#1b1a17" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"';
  const torte = ['mut', 'eher', 'kategorie', 'alle', 'regel', 'nie'].map((a, i) => { const p = w => `${(Math.cos(w) * 16).toFixed(1)} ${(Math.sin(w) * 16).toFixed(1)}`, w = (i * 60 - 90) * Math.PI / 180; return `<path d="M0 0L${p(w)}A16 16 0 0 1 ${p(w + Math.PI / 3)}z" fill="${FARBE[a]}" stroke="#f3e6c8" stroke-width="2"/>`; }).join('') + '<circle r="6.500" fill="#f3e6c8"/><circle r="2.500" fill="#1b1a17"/>';
  const ZEICHEN = {
    item: `<rect x="-13" y="-3" width="26" height="16" fill="#fff" stroke="#1b1a17" stroke-width="3" stroke-linejoin="round"/><path d="M-15-9h30v7h-30zM0-9V13M0-9q-11 0-9-6 4-4 9 6 5-10 9-6 2 6-9 6" fill="#ffd24a" stroke="#1b1a17" stroke-width="2.600" stroke-linejoin="round"/>`,
    karte: torte,
    wasserfall: `<path d="M-11-12v13M-4-13v19M4-13v13M11-12v17" stroke="#fff" fill="none" stroke-width="4" stroke-linecap="round"/><path d="M-14 12q5-5 9.500 0t9.500 0 9.500 0" fill="none" stroke="#fff" stroke-width="3.500" stroke-linecap="round"/>`,
    becher: `<path d="M-10-3H10L7 14H-7z" fill="#fff" stroke="#1b1a17" stroke-width="3" stroke-linejoin="round"/><circle cx="4" cy="-11" r="4.500" fill="#fff" stroke="#1b1a17" stroke-width="2.500"/>`,
    ereignis: `<path d="M3-15-9 2h8l-3 13L9-3H1z" fill="#1b1a17" stroke="#1b1a17" stroke-width="2" stroke-linejoin="round"/>`,
    slot: `<rect x="-15" y="-9" width="30" height="18" rx="3" fill="#fff" stroke="#1b1a17" stroke-width="3"/><path d="M-5-9V9M5-9V9" stroke="#1b1a17" stroke-width="2"/><path d="M-13-3h6l-4 8M-3-3h6l-4 8M7-3h6l-4 8" fill="none" stroke="#d6336c" stroke-width="2.500" stroke-linecap="round" stroke-linejoin="round"/>`
  }, GRUND = { item: '#8a5cd6', slot: '#d6336c', karte: '#f3e6c8', wasserfall: '#2f86d6', becher: '#e4472f', ereignis: '#f0b429' };

  // Entdeckte Falle: offener Gully mit Augen
  const LOCH = '<ellipse cy="3" rx="15" ry="11" fill="#1b1a17"/><ellipse cy="3" rx="15" ry="11" fill="none" stroke="#5b6b78" stroke-width="3"/><circle cx="-5" cy="3" r="3" fill="#ffd24a"/><circle cx="5" cy="3" r="3" fill="#ffd24a"/>';
  function lage(n, hoch, form) {
    const W = hoch ? 900 : Math.round(1000 * Math.max(1.150, Math.min(1.750, form))), H = hoch ? Math.round(900 / Math.max(.560, Math.min(.900, form))) : 1000;
    const reihen = hoch ? (n <= 30 ? 5 : n <= 44 ? 6 : 7) : (n <= 30 ? 3 : n <= 44 ? 4 : 5), sp = Math.ceil(n / reihen);
    const unten = hoch ? 84 : 98, dy = (H - unten) / (reihen + .060), oben = dy * 1.060 - 0, rand = hoch ? 78 : 92, dx = (W - 2 * rand) / (sp - 1), p = [];
    for (let i = 0; i < n; i++) { const z = Math.floor(i / sp), s = i % sp, x = z % 2 ? sp - 1 - s : s; p.push([rand + x * dx, oben + z * dy + Math.sin((x + z) * 1.150) * Math.min(9, dy * .050)]); }
    return { W, H, p, r: Math.min(dx * .420, dy * .220, 48), dy, reihen, sp };
  }
  function weg(p) {
    let d = `M${p[0]}`;
    for (let i = 1; i < p.length; i++) { const [a, b] = [p[i - 1], p[i]]; if (Math.abs(a[0] - b[0]) < 20 && Math.abs(a[1] - b[1]) > 60) { const aus = a[0] > 400 ? 66 : -66; d += `C${a[0] + aus} ${a[1]} ${b[0] + aus} ${b[1]} ${b}`; } else d += `L${b}`; }
    return d;
  }
  class Brett {
    constructor(el) { this.el = el; this.schluessel = ''; }
    zeichnen(s) {
      const bw = this.el.clientWidth, bh = this.el.clientHeight; if (!bw || !bh) return false;
      const form = Math.round(bw / bh * 20) / 20 || 1, hoch = form < 1.150, ent = s.entdeckt || {}, k = [s.brett, Object.keys(ent), bw, bh, s.leute.map(p => p.id + p.figur)].join('|');
      if (k === this.schluessel) return false;
      this.schluessel = k; const L = this.L = lage(s.brett.length, hoch, form), R = root.Regeln.ORTE, f = L.r / 24, g = G(), z = g.zufall(s.brett.length * 7 + 3), n = s.brett.length;
      this.m = Math.min(bw / L.W, bh / L.H); this.x0 = (bw - L.W * this.m) / 2; this.y0 = (bh - L.H * this.m) / 2;
      const fuss = L.r * 1.020, band = L.dy - L.r * 2.250, kn = Math.min(1.350, band / 122), halb = 72 * kn;
      const gross = s.brett.map((a, i) => ({ a, i })).filter(o => o.a !== 'karte' && !ZEICHEN[o.a]);
      const mitte = o => Math.max(halb + 4, Math.min(L.W - halb - 4, L.p[o.i][0]));
      let reihen = '';
      for (let q = 0; q < L.reihen; q++) {
        const y = L.p[Math.min(q * L.sp, n - 1)][1] - fuss, hier = gross.filter(o => Math.floor(o.i / L.sp) === q), lat = [];
        // In den Kehren keine Häuser auf die Straße stellen
        const links = q && q % 2 === 0 ? L.p[0][0] + L.r * .950 : -190, rechts = q % 2 ? L.W - L.p[0][0] - L.r * .950 : L.W + 190, mx = o => Math.max(links + halb + 2, Math.min(rechts - halb - 2, mitte(o)));
        for (let i = q * L.sp; i < Math.min(n, (q + 1) * L.sp) - 1; i += 3) { const x = (L.p[i][0] + L.p[i + 1][0]) / 2; if (!hier.some(o => Math.abs(mx(o) - x) < halb + 10)) lat.push(x); }
        reihen += `<g transform="translate(0 ${y.toFixed(1)})">${g.zeile(links, rechts, band, hier.map(o => [mx(o) - halb, mx(o) + halb]), z)}<path d="M-900-2H${L.W + 900}V8H-900z" fill="#3d5a58"/>${lat.map(x => `<g transform="translate(${x.toFixed(0)} 2) scale(${Math.min(1.200, band / 95).toFixed(2)})">${g.laterne()}</g>`).join('')}${hier.map(o => `<g transform="translate(${mx(o).toFixed(0)} 0) scale(${kn.toFixed(2)})">${o.a === 'start' ? g.zuhause() : o.a === 'ziel' ? g.doenerstand() : g.KNEIPE[+o.a.slice(3)]()}</g>`).join('')}</g>`;
      }
      const felder = s.brett.map((a, i) => {
        const [x, y] = L.p[i], o = a.startsWith('ort'), rand = a === 'start' || a === 'ziel', art = o ? 'karte' : a;
        return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><ellipse cy="${L.r * .200}" rx="${L.r * 1.060}" ry="${L.r}" fill="#0a1513" opacity=".5"/><circle r="${L.r}" fill="${rand ? '#ffb74a' : GRUND[art]}" stroke="${o ? '#ffb74a' : '#0a1513'}" stroke-width="${o ? L.r * .180 : 3.500}"/>${art === 'karte' ? `<circle r="${L.r * .820}" fill="none" stroke="#c9a96a" stroke-width="1.600" stroke-dasharray="2.500 3.500"/>` : `<circle r="${L.r * .820}" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="1.800"/>`}${rand ? `<text y="${L.r * .180}" text-anchor="middle" font-size="${L.r * .520}" class="ortname dunkel">${a === 'start' ? 'Los' : 'Ziel'}</text>` : `<g transform="scale(${(f * (art === 'karte' ? .930 : 1)).toFixed(2)})">${ent[i] != null ? LOCH : ZEICHEN[art]}</g>`}</g>`;
      }).join('');
      const d = weg(L.p), str = (f, w, x) => `<path d="${d}" fill="none" stroke="${f}" stroke-width="${w.toFixed(1)}" stroke-linejoin="round" stroke-linecap="round" ${x || ''}/>`;
      const himmel = L.p[0][1] - fuss; let busch = `<path d="M-900 ${L.H - 22}H${L.W + 900}v200H-900z" fill="#1d4a34"/><path d="M-900 ${L.H - 22}H${L.W + 900}" stroke="#0a1513" stroke-width="4"/>`;
      for (let x = -200; x < L.W + 200; x += 46 + z() * 80) { const b = 9 + z() * 9; busch += `<path d="M${x.toFixed(0)} ${L.H - 18}q-4-${b.toFixed(0)} 12-${b.toFixed(0)} 4-14 18-10 14-2 15 10 14 0 10 ${b.toFixed(0)}z" fill="${z() < .5 ? '#2f6b45' : '#28583c'}" stroke="#0a1513" stroke-width="3.500" stroke-linejoin="round"/>`; }
      this.el.innerHTML = `<svg class="strasse" viewBox="0 0 ${L.W} ${L.H}" preserveAspectRatio="xMidYMid meet"><defs>${g.farben}</defs><path d="M-900-900h${L.W + 1800}v902H-900z" fill="#2b2350"/><path d="M-900 0h${L.W + 1800}v${himmel}H-900z" fill="url(#himmel)"/>${g.sterne(L.W, himmel * .600, 46, z)}${g.mond(L.W * .620, himmel * .280, Math.min(30, himmel * .150))}<g>${reihen}</g>${str('#0a1513', L.r * 1.900)}${str('#6d8580', L.r * 1.760)}${str('#2c4147', L.r * 1.560)}${str('#3b545a', L.r * 1.200, `stroke-dasharray="2 ${(L.r * .420).toFixed(0)}"`).replace('stroke-linecap="round"', 'stroke-linecap="butt"')}${felder}${busch}</svg><div class="ring"></div>${s.leute.map(p => `<div class="stein" data-id="${p.id}"><div class="wipp">${root.Figuren.svg(p.figur)}${G().krone()}</div></div>`).join('')}<div class="ruf"></div>`;
      this.setzen(s, null, true);
      return true;
    }
    punkt(f) { const [x, y] = this.L.p[f]; return [this.x0 + x * this.m, this.y0 + y * this.m]; }
    setzen(s, anders, sofort) {
      if (!this.L) return;
      const auf = {}, R = this.L.r * this.m; for (const p of s.leute) { const f = Math.min(anders && anders[p.id] != null ? anders[p.id] : p.feld, s.brett.length - 1); (auf[f] = auf[f] || []).push(p); }
      const vorn = Math.max(...s.leute.map(p => p.feld)), erster = vorn > 0 && s.leute.filter(p => p.feld === vorn);
      const dran = s.phase !== 'ende' && s.leute[s.dran] && s.leute[s.dran].id;
      for (const f in auf) auf[f].forEach((p, i, l) => {
        const el = this.el.querySelector(`[data-id="${p.id}"]`); if (!el) return;
        const n = l.length, r = n === 1 ? 0 : R * (n > 5 ? 1 : .680), w = i / n * Math.PI * 2 + Math.PI / 2, [x, y] = this.punkt(f), oy = Math.sin(w) * r * .620;
        const gr = R * 2.900 * (n > 5 ? .560 : n > 2 ? .700 : n > 1 ? .820 : 1);
        if (sofort) el.style.transition = 'none';
        el.style.transform = `translate(${(x + Math.cos(w) * r).toFixed(1)}px,${(y + oy + R * .420).toFixed(1)}px) scale(${(gr / 100).toFixed(3)})`;
        el.style.zIndex = Math.round(10 + (y + oy) / 4) + (p.id === dran ? 2 : 0);
        el.classList.toggle('dran', p.id === dran); el.classList.toggle('erster', !!erster && erster.length === 1 && erster[0] === p);
        if (sofort) { el.getBoundingClientRect(); el.style.transition = ''; }
      });
    }
    async laufen(s, id, von, nach, ms, beiSchritt) {
      const pos = {}, st = this.el.querySelector(`[data-id="${id}"]`), step = nach > von ? 1 : -1;
      if (st) st.classList.add('laeuft');
      for (let f = von; f !== nach;) { f += step; pos[id] = f; this.setzen(s, pos); if (beiSchritt) beiSchritt(f === nach, this.punkt(f)); await new Promise(ok => setTimeout(ok, ms)); }
      if (st) st.classList.remove('laeuft');
      const r = this.el.querySelector('.ring'); if (r) { const [x, y] = this.punkt(nach), d = this.L.r * this.m * 2; r.style.cssText = `left:${x - d / 2}px;top:${y - d / 2}px;width:${d}px;height:${d}px`; r.classList.remove('an'); r.getBoundingClientRect(); r.classList.add('an'); }
    }
    // Mitte einer Figur auf dem Bildschirm
    wo(s, id) { const p = s.leute.find(q => q.id === id), b = this.el.getBoundingClientRect(); if (!p || !this.L) return null; const [x, y] = this.punkt(Math.min(p.feld, s.brett.length - 1)); return [b.left + x, b.top + y - this.L.r * this.m]; }
    // Zwischenruf über einer Figur
    rufen(feld, text) {
      const r = this.el.querySelector('.ruf'); if (!r) return; const [x, y] = this.punkt(feld), b = this.el.clientWidth;
      r.textContent = text; r.style.left = '0'; r.style.top = '0'; const w = r.offsetWidth, l = Math.max(8, Math.min(b - w - 8, x - w / 2)), hoehe = this.L.r * this.m * 2.700, oben = y - hoehe - r.offsetHeight;
      r.style.left = l + 'px'; r.style.top = Math.max(6, oben) + 'px'; r.style.setProperty('--z', Math.max(14, Math.min(w - 14, x - l)) + 'px'); r.classList.remove('an'); r.getBoundingClientRect(); r.classList.add('an');
    }
  }
  root.Brett = Brett; root.FARBE = FARBE;
})(globalThis);
