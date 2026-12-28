/* Spezialeffekte: eine Zeichenfläche über allem für Teilchen, dazu Geräusche aus dem Rechner (keine Tondateien) und Vibration.
   Läuft nur, solange etwas fliegt. Kein Stroboskop: höchstens ein einzelnes, weiches Aufleuchten. */
(function (root) {
  'use strict';
  const c = document.createElement('canvas'), x = c.getContext('2d'), T = Math.PI * 2, z = (a, b) => a + Math.random() * (b - a), aus = l => l[Math.floor(Math.random() * l.length)];
  c.id = 'effekte'; c.setAttribute('aria-hidden', 'true');
  const BUNT = ['#ffb74a', '#e4472f', '#8a5cd6', '#35a058', '#59cfe0', '#f77fa8', '#fff8e6'];
  let teile = [], laeuft = false, W = 0, H = 0, d = 1, letzt = 0, ruhig = false, ton = true, A = null, laut = null;
  function groesse() { d = Math.min(1.500, devicePixelRatio || 1); W = innerWidth; H = innerHeight; c.width = W * d; c.height = H * d; }
  const M = {
    zettel(p) { x.rotate(p.w); x.scale(1, Math.cos(p.w * 2.300)); x.fillStyle = p.f; x.fillRect(-p.r, -p.r * .600, p.r * 2, p.r * 1.200); },
    funke(p) { x.fillStyle = p.f; x.beginPath(); x.arc(0, 0, p.r * Math.max(.200, p.l / p.L), 0, T); x.fill(); },
    blase(p) { x.strokeStyle = '#fff8e6'; x.lineWidth = 2; x.beginPath(); x.arc(0, 0, p.r, 0, T); x.stroke(); x.fillStyle = '#fff8e655'; x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc(-p.r * .350, -p.r * .350, p.r * .180, 0, T); x.fill(); },
    tropfen(p) { x.rotate(Math.atan2(p.vy, p.vx) - Math.PI / 2); x.fillStyle = p.f; x.beginPath(); x.moveTo(0, -p.r * 2.200); x.quadraticCurveTo(p.r * 1.300, 0, 0, p.r); x.quadraticCurveTo(-p.r * 1.300, 0, 0, -p.r * 2.200); x.fill(); },
    // Kronkorken statt Münzen
    korken(p) { x.rotate(p.w); x.scale(1, Math.max(.150, Math.abs(Math.cos(p.w * 1.700)))); x.fillStyle = p.f; x.strokeStyle = '#1b1a17'; x.lineWidth = 2.500; x.beginPath(); for (let i = 0; i <= 28; i++) { const w = i / 28 * T, r = p.r * (i % 2 ? 1 : .840); x.lineTo(Math.cos(w) * r, Math.sin(w) * r); } x.fill(); x.stroke(); x.fillStyle = '#fff8e6'; x.beginPath(); x.arc(0, 0, p.r * .520, 0, T); x.fill(); },
    flamme(p) { const q = p.l / p.L, r = p.r * q; x.fillStyle = q > .650 ? '#ffd24a' : q > .350 ? '#ff7a2f' : '#e4472f'; x.beginPath(); x.moveTo(0, -r * 1.900); x.quadraticCurveTo(r * 1.300, 0, 0, r); x.quadraticCurveTo(-r * 1.300, 0, 0, -r * 1.900); x.fill(); },
    ringel(p) { const q = 1 - p.l / p.L; x.strokeStyle = p.f; x.lineWidth = 8 * (1 - q); x.beginPath(); x.arc(0, 0, p.r * q, 0, T); x.stroke(); }
  };
  function neu(art, px, py, o) { if (teile.length < 420) teile.push(Object.assign({ art, x: px, y: py, vx: 0, vy: 0, g: 0, r: 6, w: z(0, T), dw: z(-6, 6), f: aus(BUNT), l: 1.500, warte: 0, luft: 0 }, o)); const p = teile[teile.length - 1]; p.L = p.l; }
  function los() { if (laeuft) return; laeuft = true; letzt = performance.now(); if (c.width !== Math.round(innerWidth * d)) groesse(); requestAnimationFrame(bild); }
  function bild(t) {
    const dt = Math.min(.040, (t - letzt) / 1000); letzt = t; x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, c.width, c.height);
    for (const p of teile) {
      if ((p.warte -= dt) > 0) continue;
      if (p.start) { p.start(); p.start = null; }
      p.l -= dt; if (p.bahn) { const [a, b] = p.bahn(1 - Math.max(0, p.l) / p.L); p.x = a; p.y = b; } p.vy += p.g * dt; p.vx *= 1 - p.luft * dt; p.vy *= 1 - p.luft * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.w += p.dw * dt;
      if (p.l <= 0) continue;
      x.setTransform(d, 0, 0, d, p.x * d, p.y * d); x.globalAlpha = Math.min(1, p.l / Math.min(.500, p.L)); M[p.art](p);
    }
    x.globalAlpha = 1; teile = teile.filter(p => p.l > 0 && p.y < H + 120);
    if (teile.length) requestAnimationFrame(bild); else { laeuft = false; x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, c.width, c.height); }
  }
  const N = n => Math.round(n * Math.min(1.300, Math.max(.550, W / 1100))), viel = f => { if (ruhig) return; if (!W) groesse(); f(); los(); };
  const knall = (px, py, n, k, art, o) => { for (let i = 0; i < n; i++) { const w = z(0, T), v = z(.2, 1) * k; neu(art || 'funke', px, py, Object.assign({ vx: Math.cos(w) * v, vy: Math.sin(w) * v, g: 500, l: z(.6, 1.300), r: z(3, 7), luft: 1.200 }, typeof o === 'function' ? o() : o)); } };
  const FX = {
    konfetti: () => viel(() => { for (const s of [0, 1]) for (let i = 0; i < N(55); i++) neu('zettel', s ? W + 10 : -10, H * .800, { vx: (s ? -1 : 1) * z(150, W * .900), vy: z(-H * 1.500, -H * .600), g: H * 1.300, r: z(6, 11), l: z(2, 3.200), luft: .500 }); }),
    blasen: () => viel(() => { for (let i = 0; i < N(46); i++) neu('blase', z(0, W), H + z(10, 60), { vx: z(-25, 25), vy: z(-H * .900, -H * .350), r: z(5, 22), l: z(1.300, 2.300), warte: z(0, .7) }); for (let i = 0; i < N(34); i++) neu('tropfen', W / 2 + z(-40, 40), H * .420, { vx: z(-W * .450, W * .450), vy: z(-H * .900, -H * .200), g: H * 1.900, f: aus(['#ffbf3f', '#ffd98a', '#fff8e6']), r: z(5, 11), l: 1.600 }); }),
    korken: n => viel(() => { for (let i = 0; i < N(n || 70); i++) neu('korken', z(0, W), -30, { vx: z(-40, 40), vy: z(60, 300), g: H * .800, r: z(13, 25), f: aus(['#ffb74a', '#e4472f', '#d6336c', '#35a058', '#2f86d6']), l: 3.500, warte: z(0, 1.600) }); }),
    brunnen: () => viel(() => { for (let i = 0; i < N(34); i++) neu('korken', W / 2, H * .600, { vx: z(-W * .350, W * .350), vy: z(-H * 1.200, -H * .500), g: H * 1.700, r: z(12, 21), f: aus(['#ffb74a', '#35a058', '#ffd24a']), l: 2.400 }); }),
    regen: () => viel(() => { for (let i = 0; i < N(80); i++) neu('tropfen', z(0, W), -20, { vx: -40, vy: z(H * .700, H * 1.200), f: aus(['#7db4fa', '#4a9cf0', '#bfe0ff']), r: z(4, 9), l: 2, warte: z(0, 1.300) }); }),
    bierregen: () => viel(() => { for (let i = 0; i < N(80); i++) neu('tropfen', z(0, W), -20, { vy: z(H * .700, H * 1.200), f: aus(['#ffbf3f', '#ffd98a', '#f2a51f']), r: z(5, 10), l: 2, warte: z(0, 1.300) }); }),
    feuer: () => viel(() => { for (let i = 0; i < N(90); i++) neu('flamme', z(0, W), H + 20, { vx: z(-30, 30), vy: z(-H * .550, -H * .150), r: z(14, 34), dw: 0, w: 0, l: z(.8, 1.400), warte: z(0, 1.200) }); }),
    feuerwerk: n => viel(() => { for (let k = 0; k < (n || 7); k++) { const px = z(W * .120, W * .880), py = z(H * .100, H * .450), f = aus(BUNT), w = .200 + k * .550; neu('funke', px, H, { vy: -(H - py) / .7, r: 4, f, l: .7, warte: w, luft: 0 }); neu('ringel', px, py, { r: 150, f, l: .7, warte: w + .700, start: () => { knall(px, py, N(46), Math.min(W, H) * .550, 'funke', () => ({ f: Math.random() < .250 ? '#fff' : f, g: 190, l: z(.9, 1.700) })); FX.ton('knall'); } }); } }),
    staub: (px, py) => viel(() => { for (let i = 0; i < 12; i++) neu('funke', px, py, { vx: z(-130, 130), vy: z(-90, -10), g: 160, f: '#d9cba4', r: z(3, 8), l: z(.3, .6) }); }),
    platsch: (px, py) => viel(() => { knall(px, py, 46, 620, 'tropfen', () => ({ f: aus(['#ffbf3f', '#ffd98a', '#fff8e6']), g: 1100, r: z(5, 12), l: z(.7, 1.400) })); knall(px, py, 14, 300, 'blase', () => ({ g: -120, r: z(6, 16) })); }),
    sterne: (px, py) => viel(() => knall(px, py, 26, 420, 'funke', () => ({ f: aus(['#ffd24a', '#ffb74a', '#fff8e6']) }))),
    klasse(k, ms) { if (ruhig) return; const b = document.body; b.classList.remove(k); b.getBoundingClientRect(); b.classList.add(k); clearTimeout(FX['_' + k]); FX['_' + k] = setTimeout(() => b.classList.remove(k), ms); },
    wackeln: () => FX.klasse('wackeln', 520), leuchten: () => FX.klasse('leuchten', 700),
    // Leuchtkugel fliegt im Bogen von a nach b und platzt dort
    komet: (ax, ay, bx, by, f, warte) => viel(() => {
      const w = warte || 0, D = 1.300, hx = (ax + bx) / 2, hy = Math.min(ay, by) - H * .300, bahn = q => { const e = q * q * (3 - 2 * q), i = 1 - e; return [i * i * ax + 2 * i * e * hx + e * e * bx, i * i * ay + 2 * i * e * hy + e * e * by]; }, farben = f || ['#ffbf3f', '#ffd98a', '#fff8e6'];
      for (let i = 0; i < 46; i++) { const q = i / 46, [px, py] = bahn(q); neu('funke', px + z(-6, 6), py + z(-6, 6), { vx: z(-30, 30), vy: z(-20, 60), f: aus(farben), r: z(4, 10), l: z(.4, .9), warte: w + q * D }); }
      neu('korken', ax, ay, { bahn, r: 26, f: farben[0], l: D, warte: w, dw: 14 });
      neu('ringel', bx, by, { r: 130, f: farben[0], l: .7, warte: w + D, start: () => { knall(bx, by, 40, 480, 'tropfen', () => ({ f: aus(farben), r: z(4, 9), g: 900 })); FX.ton('landen'); } });
    }),
    // Schaumwelle, die einmal über den Bildschirm schwappt
    schaum() { if (ruhig) return; const e = document.createElement('div'); e.className = 'schaum'; e.innerHTML = `<svg viewBox="0 0 1200 90" preserveAspectRatio="none"><path d="M0 90V50q30-44 80-20 40-50 100-16 50-40 110 4 60-42 120 2 50-40 110-4 60-36 110 6 50-46 120-6 50-36 110 2 60-40 110 0 60-34 110 6 60-30 120 10v66z" fill="#fff8e6"/></svg><i></i>`; document.body.append(e); setTimeout(() => e.remove(), 1500); },
    taxi() { if (ruhig) return; const e = document.createElement('div'); e.className = 'taxi'; e.innerHTML = `<svg viewBox="0 0 240 110"><path d="M8 76q0-24 26-26l22-32q5-7 14-7h72q9 0 15 7l26 32 34 6q14 3 14 18v12H8z" fill="#ffd24a" stroke="#1b1a17" stroke-width="6" stroke-linejoin="round"/><path d="M66 48l16-24h28v24zM120 24h22q5 0 8 4l15 20h-45z" fill="#bfe0ff" stroke="#1b1a17" stroke-width="5" stroke-linejoin="round"/><path d="M92 0h42v13H92z" fill="#fff" stroke="#1b1a17" stroke-width="5"/><text x="113" y="11" text-anchor="middle" style="font:700 12px Text;fill:#1b1a17">TAXI</text><path d="M20 66h200" stroke="#1b1a17" stroke-width="7" stroke-dasharray="9 9"/><g fill="#333" stroke="#1b1a17" stroke-width="6"><circle cx="58" cy="86" r="18"/><circle cx="180" cy="86" r="18"/></g><g fill="#ddd"><circle cx="58" cy="86" r="6"/><circle cx="180" cy="86" r="6"/></g><path d="M230 66l10 3v8h-10z" fill="#fff"/></svg>`; document.body.append(e); FX.ton('hupe'); setTimeout(() => e.remove(), 1900); },
    // ---------- Geräusche ----------
    ton(n) {
      if (!ton || !A || A.state !== 'running') return; const t = A.currentTime;
      const o = (f, a, l, v, typ, f2) => { const q = A.createOscillator(), g = A.createGain(); q.type = typ || 'triangle'; q.frequency.setValueAtTime(f, t + a); if (f2) q.frequency.exponentialRampToValueAtTime(f2, t + a + l); g.gain.setValueAtTime(.0001, t + a); g.gain.exponentialRampToValueAtTime(v, t + a + .012); g.gain.exponentialRampToValueAtTime(.0001, t + a + l); q.connect(g).connect(laut); q.start(t + a); q.stop(t + a + l + .030); };
      const r = (a, l, v, f, typ) => { const n = Math.ceil(A.sampleRate * l), b = A.createBuffer(1, n, A.sampleRate), k = b.getChannelData(0); for (let i = 0; i < n; i++) k[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2; const s = A.createBufferSource(), q = A.createBiquadFilter(), g = A.createGain(); s.buffer = b; q.type = typ || 'bandpass'; q.frequency.value = f; g.gain.value = v; s.connect(q).connect(g).connect(laut); s.start(t + a); };
      ({
        wuerfel() { [.55, .68, .83, .95, 1.080, 1.200].forEach((a, i) => { r(a, .060, .9 - i * .100, 1900 + Math.random() * 1200); o(300 + Math.random() * 160, a, .050, .2, 'square'); }); },
        hop() { o(330, 0, .110, .22, 'sine', 620); }, landen() { o(200, 0, .140, .4, 'sine', 90); },
        prost() { [2100, 2790, 3520].forEach((f, i) => o(f, i * .015, .9, .14, 'sine')); r(.05, .7, .16, 3800, 'highpass'); },
        wirbel() { for (let i = 0; i < 46; i++) r(i * .050, .045, .16 + i * .008, 900 + i * 20); o(110, 0, 2.300, .12, 'sawtooth', 330); }, rutsch() { o(1300, 0, .5, .25, 'sine', 180); r(.45, .200, .5, 300, 'lowpass'); }, rad() { let a = 0; for (let i = 0; i < 34; i++) { a += .025 + i * i * .00022; if (a < 3.100) r(a, .020, .5, 2300); } o(880, 3.150, .5, .2); },
        gut() { [523, 659, 784, 1047].forEach((f, i) => o(f, i * .090, .26, .24)); },
        jackpot() { for (let i = 0; i < 18; i++) o([784, 988, 1175, 1568][i % 4], i * .085, .16, .2, 'square'); for (let i = 0; i < 14; i++) o(2400 + Math.random() * 1500, .3 + i * .110, .120, .1, 'sine'); },
        pech() { [392, 370, 349, 262].forEach((f, i) => o(f, i * .230, i === 3 ? .7 : .22, .2, 'sawtooth', i === 3 ? 185 : 0)); },
        walze() { for (let i = 0; i < 24; i++) r(i * i * .0040 + i * .008, .025, .35, 2600); [1.300, 1.800].forEach(a => { o(170, a, .120, .45, 'sine', 80); r(a, .050, .5, 1200); }); },
        wusch() { r(0, .45, .4, 900); }, regen() { r(0, 1.600, .2, 5200, 'highpass'); for (let i = 0; i < 9; i++) o(900 + Math.random() * 900, i * .130, .080, .09, 'sine', 1900); },
        feuer() { r(0, 1.100, .5, 420, 'lowpass'); for (let i = 0; i < 9; i++) r(Math.random() * 1.100, .030, .5, 2400); }, blitz() { r(0, .9, .7, 260, 'lowpass'); r(0, .080, .4, 4000, 'highpass'); },
        stempel() { o(130, 0, .200, .6, 'sine', 50); r(0, .080, .6, 600); }, hupe() { [0, .22].forEach(a => { o(392, a, .16, .14, 'square'); o(494, a, .16, .14, 'square'); }); r(.4, 1, .25, 500); },
        party() { for (let i = 0; i < 8; i++) { o(120, i * .240, .150, .6, 'sine', 45); o([523, 659, 784, 1047][i % 4], i * .240 + .120, .120, .14, 'square'); } },
        fanfare() { [[523, 0], [523, .150], [523, .300], [698, .450], [880, .800], [784, 1.050], [880, 1.200], [1047, 1.400]].forEach(([f, a]) => { o(f, a, a === 1.400 ? 1.100 : .24, .22, 'sawtooth'); o(f / 2, a, a === 1.400 ? 1.100 : .24, .16); }); },
        knall() { r(0, .5, .35, 700, 'lowpass'); r(.10, .5, .080, 5000, 'highpass'); }, tick() { o(1000, 0, .050, .2, 'square'); }, gong() { [196, 293, 392].forEach(f => o(f, 0, 1.400, .25, 'sine')); }
      })[n]?.();
    },
    summen: m => { if (ton && navigator.vibrate) try { navigator.vibrate(m); } catch (e) {} },
    // Tonspur eines Films über den schon freigeschalteten Ton abspielen (so geht es auch auf dem iPhone ohne neues Antippen)
    spur: async blob => { if (!A) return null; try { return await A.decodeAudioData(await blob.arrayBuffer()); } catch (e) { return null; } },
    abspielen(buf, ab) { if (!buf || !ton || !A || A.state !== 'running' || ab >= buf.duration) return () => {}; const q = A.createBufferSource(), g = A.createGain(); g.gain.value = .8; q.buffer = buf; q.connect(g).connect(A.destination); q.start(0, ab); return () => { try { q.stop(); } catch (e) {} }; },
    stellen(o) { if (o.ruhig != null) { ruhig = o.ruhig; if (ruhig) teile = []; } if (o.ton != null) { ton = o.ton; } }
  };
  // Handys erlauben Ton erst nach dem ersten Tippen
  function wecken() { try { if (!A) { A = new (root.AudioContext || root.webkitAudioContext)(); laut = A.createDynamicsCompressor(); const g = A.createGain(); g.gain.value = .7; laut.connect(g).connect(A.destination); } if (A.state !== 'running') A.resume(); } catch (e) {} }
  addEventListener('pointerdown', wecken); addEventListener('keydown', wecken); addEventListener('resize', groesse);
  document.addEventListener('visibilitychange', () => { if (document.hidden) teile = []; });
  document.body.append(c); root.FX = FX;
})(globalThis);
