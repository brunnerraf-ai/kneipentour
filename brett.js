/* Das Brett: Bierdeckel auf einer Straße, Kneipen am Rand. Rechnet die Lage einmal aus und bewegt danach nur noch die Figuren. */
(function (root) {
  'use strict';
  const FARBE = { mut: '#e4472f', eher: '#8a5cd6', kategorie: '#2f86d6', alle: '#35a058', regel: '#f0b429', joker: '#1b1a17' };
  const HAUS = ['#a8483a', '#7a4a9c', '#2d7f86', '#c23a78', '#4b8a3f'];
  // Symbole im Feld 40 × 40, Mitte bei 0,0
  const Z = 'fill="none" stroke="#1b1a17" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"';
  const ZEICHEN = {
    karte: ['mut', 'eher', 'kategorie', 'alle', 'regel', 'joker'].map((a, i) => { const w = (i * 60 - 90) * Math.PI / 180; return `<circle cx="${(Math.cos(w) * 10.500).toFixed(1)}" cy="${(Math.sin(w) * 10.500).toFixed(1)}" r="4.200" fill="${FARBE[a]}"/>`; }).join(''),
    wasserfall: `<path d="M-11-10v14M-4-12v20M4-12v14M11-10v18" stroke="#2f86d6" fill="none" stroke-width="4" stroke-linecap="round"/><path d="M-14 13q5-5 9.500 0t9.500 0 9.500 0" ${Z}/>`,
    becher: `<path d="M-9-3H9L6 14H-6z" fill="#e4472f" stroke="#1b1a17" stroke-width="3" stroke-linejoin="round"/><circle cx="3" cy="-11" r="4.500" fill="#fff" stroke="#1b1a17" stroke-width="2.500"/>`,
    ereignis: `<path d="M-13 5h17M-3-3 5 5l-8 8M13-6H-4M3-13l-8 7 8 7" ${Z}/>`
  };
  const haus = (i, n) => `<path d="M-44-6V-50L0-74 44-50V-6z" fill="${HAUS[i]}" stroke="#0b1714" stroke-width="4" stroke-linejoin="round"/><path d="M-30-40h16v16h-16zM14-40h16v16H14z" fill="#ffd98a"/><path d="M-9-6v-24H9v24z" fill="#ffb74a"/><rect x="${-n.length * 6.600 - 10}" y="-14" width="${n.length * 13.200 + 20}" height="28" rx="6" fill="#0b1714" stroke="#ffd98a" stroke-width="2.500"/><text y="6.500" text-anchor="middle" font-size="18" class="ortname">${n}</text>`;

  function lage(n, hoch, form) {
    const W = hoch ? 900 : Math.round(1000 * Math.max(1.150, Math.min(1.750, form))), H = hoch ? Math.round(900 / Math.max(.560, Math.min(.900, form))) : 1000, reihen = hoch ? (n <= 30 ? 5 : n <= 44 ? 6 : 8) : (n <= 30 ? 3 : n <= 44 ? 4 : 5), sp = Math.ceil(n / reihen);
    const oben = hoch ? 120 : 150, unten = hoch ? 100 : 110, rand = 80, dy = (H - oben - unten) / (reihen - 1 || 1), dx = (W - 2 * rand) / (sp - 1), p = [];
    for (let i = 0; i < n; i++) {
      const z = Math.floor(i / sp), s = i % sp, x = z % 2 ? sp - 1 - s : s;
      const rest = z === reihen - 1 ? n - z * sp : sp;
      p.push([rand + x * dx + (rest === 1 ? 0 : 0), oben + z * dy + Math.sin((x + z) * 1.150) * Math.min(16, dy * .1)]);
    }
    return { W, H, p, r: Math.min(dx * .400, dy * .300, 46), dy };
  }
  function weg(p) {
    let d = `M${p[0]}`;
    for (let i = 1; i < p.length; i++) {
      const [a, b] = [p[i - 1], p[i]], gleich = Math.abs(a[0] - b[0]) < 30 && Math.abs(a[1] - b[1]) > 60;
      if (gleich) { const aus = a[0] > 400 ? 62 : -62; d += `C${a[0] + aus} ${a[1]} ${b[0] + aus} ${b[1]} ${b}`; } else d += `L${b}`;
    }
    return d;
  }
  class Brett {
    constructor(el) { this.el = el; this.schluessel = ''; this.ort = {}; }
    zeichnen(s) {
      const form = Math.round(this.el.clientWidth / this.el.clientHeight * 20) / 20 || 1, hoch = form < 1.150, k = s.brett.join() + form + s.leute.map(p => p.id + p.figur).join();
      if (k === this.schluessel) return false;
      this.schluessel = k; const L = this.L = lage(s.brett.length, hoch, form), R = root.Regeln.ORTE, f = L.r / 24;
      const felder = s.brett.map((a, i) => {
        const [x, y] = L.p[i], o = a.startsWith('ort');
        if (a === 'start' || a === 'ziel') return `<g transform="translate(${x} ${y})"><circle r="${L.r * 1.080}" fill="${a === 'ziel' ? '#ffb74a' : '#f3e6c8'}" stroke="#0b1714" stroke-width="4"/>${a === 'ziel' ? `<g transform="scale(${f * .420}) translate(-50 -62)">${root.Figuren.F[10].d}</g>` : `<path transform="scale(${f})" d="M-13 1 0-12 13 1M-9-2V11H9V-2M-3 11V3h6v8" ${Z}/>`}<text y="${L.r + 25}" text-anchor="middle" font-size="19" class="ortname">${a === 'ziel' ? 'Döner, 4 Uhr' : 'Zuhause'}</text></g>`;
        return `<g transform="translate(${x} ${y})"><circle r="${L.r}" fill="#f3e6c8" stroke="${o ? '#ffb74a' : '#0b1714'}" stroke-width="${o ? 7 : 4}"/><circle r="${L.r * .850}" fill="none" stroke="#cbb88d" stroke-width="1.500" stroke-dasharray="3 4"/><g transform="scale(${f})">${ZEICHEN[o ? 'karte' : a]}</g></g>`;
      }).join('');
      const haeuser = s.brett.map((a, i) => a.startsWith('ort') ? `<g transform="translate(${Math.max(90, Math.min(L.W - 90, L.p[i][0]))} ${L.p[i][1] - L.r - 14}) scale(${Math.min(1, L.dy / 185)})">${haus(+a.slice(3), R[+a.slice(3)])}</g>` : '').join('');
      const d = weg(L.p);
      this.el.innerHTML = `<svg viewBox="0 0 ${L.W} ${L.H}" preserveAspectRatio="xMidYMid meet"><path d="${d}" fill="none" stroke="#0b1714" stroke-width="${L.r * 1.300}" stroke-linejoin="round" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#33524a" stroke-width="${L.r * 1.080}" stroke-linejoin="round" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#ffd98a" stroke-width="3" stroke-dasharray="10 14" opacity=".55"/>${haeuser}${felder}${s.leute.map(p => `<g class="stein" data-id="${p.id}"><g class="wipp"><ellipse cx="0" cy="3" rx="20" ry="6" fill="#0008"/><g transform="translate(-24 -54) scale(.48)">${root.Figuren.innen(p.figur)}</g></g></g>`).join('')}</svg>`;
      this.ort = {}; this.setzen(s, null, true);
      return true;
    }
    // felder: {id: feld}. Mehrere auf einem Feld rücken auseinander.
    setzen(s, anders, sofort) {
      if (!this.L) return;
      const auf = {}; for (const p of s.leute) { const f = Math.min(anders && anders[p.id] != null ? anders[p.id] : p.feld, s.brett.length - 1); (auf[f] = auf[f] || []).push(p); }
      const dran = s.leute[s.dran] && s.leute[s.dran].id, g = this.L.r / 24;
      for (const f in auf) auf[f].forEach((p, i, l) => {
        const el = this.el.querySelector(`[data-id="${p.id}"]`); if (!el) return;
        const n = l.length, r = n === 1 ? 0 : this.L.r * (n > 5 ? .950 : .620), w = i / n * Math.PI * 2 - Math.PI / 2, [x, y] = this.L.p[f];
        const gr = Math.min(1.700, g * 1.150) * (n > 5 ? .620 : n > 2 ? .740 : n > 1 ? .850 : 1);
        if (sofort) el.style.transition = 'none';
        el.style.transform = `translate(${(x + Math.cos(w) * r).toFixed(1)}px,${(y + Math.sin(w) * r * .700 + 12).toFixed(1)}px) scale(${gr.toFixed(2)})`;
        el.classList.toggle('dran', p.id === dran);
        if (sofort) { el.getBoundingClientRect(); el.style.transition = ''; }
      });
    }
    async laufen(s, id, von, nach, ms) {
      const pos = {}; const step = nach > von ? 1 : -1;
      for (let f = von; f !== nach;) { f += step; pos[id] = f; this.setzen(s, pos); await new Promise(ok => setTimeout(ok, ms)); }
    }
  }
  root.Brett = Brett; root.FARBE = FARBE;
})(globalThis);
