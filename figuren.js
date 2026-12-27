/* Elf eigene Figuren: lauter Getränke mit Gesicht, und ein Döner. Aus Ebenen: Beine, Arme, Körper, Glanz, Gesicht. Feld 100 × 134.
   Launen: normal, jubel, schwips, prost */
(function (root) {
  'use strict';
  const T = '#1b1a17', S = `stroke="${T}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"`;
  // x,y = Gesicht, b = halbe Körperbreite in Armhöhe, u = Unterkante, h = Schuhfarbe
  const F = [
    { name: 'Bierkrug', y: 68, x: 45, b: 29, u: 108, h: '#c23b2b', d: `<path d="M74 46h12q9 0 9 10v18q0 10-9 10H74" fill="none" ${S}/><path d="M16 38h58v64q0 6-6 6H22q-6 0-6-6z" fill="#f2a51f" ${S}/><path d="M66 42h6v60q0 4-4 4h-8q6-4 6-14z" fill="#c97a0c"/><circle cx="30" cy="94" r="3" fill="#ffdc8a"/><circle cx="42" cy="99" r="2.500" fill="#ffdc8a"/><circle cx="57" cy="92" r="3" fill="#ffdc8a"/><path d="M12 40q-3-14 10-16 6-12 19-7 12-9 21 2 16-1 15 15-1 8-10 7-4 10-11 2-8 6-14 0-9 8-14 0-12 5-16-3z" fill="#fff8e6" ${S}/>` },
    { name: 'Rotwein', y: 44, x: 50, b: 24, u: 106, h: '#7a1f35', d: `<path d="M50 74v28M30 106h40" fill="none" ${S}/><path d="M24 14h52q8 60-26 60T24 14z" fill="#fbeee6" ${S}/><path d="M24 30q13-6 26 0t26 0q-1 44-26 44T24 30z" fill="#d23a53" ${S}/><path d="M72 36q0 30-16 36 6-14 7-34z" fill="#9c2039"/>` },
    { name: 'Martini', y: 34, x: 50, b: 20, u: 106, h: '#3f7d2b', d: `<path d="M50 68v34M30 106h40" fill="none" ${S}/><path d="M8 16h84L50 70z" fill="#eef8d8" ${S}/><path d="M15 25q17-6 35 0t35 0L50 70z" fill="#c3e58c" ${S}/><path d="M66 26 88 2" fill="none" ${S}/><circle cx="83" cy="8" r="8" fill="#7fbf5a" ${S}/><circle cx="85" cy="7" r="2.500" fill="#e4472f"/>` },
    { name: 'Kurzer', y: 76, x: 50, b: 25, u: 108, h: '#1c7a8a', d: `<path d="M22 36h56l-8 72H30z" fill="#eafcff" ${S}/><path d="M24.500 54q13-6 25 0t26 0l-6 54h-39z" fill="#59cfe0" ${S}/><path d="M71 58 66 105h-9l5-47z" fill="#2ba6ba"/>` },
    { name: 'Bierflasche', y: 78, x: 50, b: 24, u: 108, h: '#e0a92a', d: `<path d="M40 16h20v22q14 8 14 26v38q0 6-6 6H32q-6 0-6-6V64q0-18 14-26z" fill="#3fa56c" ${S}/><path d="M66 54q5 6 5 14v34q0 3-3 3h-6V52z" fill="#26774a"/><path d="M36 7h28v12H36z" fill="#f4d35e" ${S}/><path d="M26 62h48v34H26z" fill="#f3e6c8" ${S}/><path d="M28 66h44" stroke="#c23b2b" stroke-width="3"/>` },
    { name: 'Dose', y: 66, x: 50, b: 28, u: 108, h: '#2b3f7a', d: `<path d="M26 24h48l6 10v64l-6 10H26l-6-10V34z" fill="#ef6a42" ${S}/><path d="M77 36v60l-5 9h-8V36z" fill="#b93f1c"/><path d="M22 86q28-12 56 0v11H22z" fill="#fff1d6"/><path d="M22 34h56M22 98h56" ${S}/><path d="M42 15h16v9H42z" fill="#d9d9d9" ${S}/>` },
    { name: 'Sekt', y: 48, x: 50, b: 17, u: 106, h: '#b98a1c', d: `<path d="M50 84v18M32 106h36" fill="none" ${S}/><path d="M34 8h32q6 78-16 78T34 8z" fill="#fff8e6" ${S}/><path d="M33.500 24q8-5 16 0t17 0q2 62-16.500 62T33.500 24z" fill="#f7d968" ${S}/><circle cx="43" cy="72" r="2.500" fill="#fff"/><circle cx="55" cy="76" r="2" fill="#fff"/><circle cx="58" cy="32" r="2.500" fill="#fff"/>` },
    { name: 'Longdrink', y: 72, x: 50, b: 24, u: 108, h: '#a33667', d: `<path d="M56 30 70 4h15" fill="none" stroke="${T}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/><path d="M56 30 70 4h15" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M24 28h52l-4 80H28z" fill="#ffe9f0" ${S}/><path d="M25.500 45q12-5 24 0t25 0l-3 63h-43z" fill="#f77fa8" ${S}/><path d="M72 50l-3 55h-8l3-55z" fill="#cf4a7b"/><circle cx="24" cy="28" r="14" fill="#ffd24a" ${S}/><path d="M24 18v20M14 28h20" stroke="#fff3c4" stroke-width="3"/>` },
    { name: 'Kaffee', y: 70, x: 46, b: 29, u: 106, h: '#5a3620', d: `<path d="M74 54h8q12 0 12 13T82 80h-8" fill="none" ${S}/><path d="M16 42h60v42q0 22-22 22H38q-22 0-22-22z" fill="#fff1d6" ${S}/><path d="M16 42h60v8q-15 7-30 0t-30 0z" fill="#8d5a3a" ${S}/><path d="M72 54v30q0 17-16 19 7-6 7-19V55z" fill="#dcc296"/><path d="M34 32q-6-8 0-14t0-12M56 32q-6-8 0-14t0-12" fill="none" stroke="#f3e6c8" stroke-width="5" stroke-linecap="round" opacity=".8"/>` },
    { name: 'Wasser', y: 76, x: 50, b: 27, u: 108, h: '#274f9e', d: `<path d="M20 20h60l-6 88H26z" fill="#f0f8ff" ${S}/><path d="M22 44q14-8 28 0t28 0l-4 64H26z" fill="#7db4fa" ${S}/><path d="M74 48l-4 57h-9l4-56z" fill="#4a86e8"/><rect x="30" y="34" width="16" height="16" rx="4" transform="rotate(-12 38 42)" fill="#fff" ${S}/>` },
    { name: 'Döner', y: 74, x: 50, b: 38, u: 108, h: '#8f3d1c', d: `<path d="M14 48q0-20 14-19 4-14 18-8 14-10 20 6 18-2 20 20z" fill="#7dbb4f" ${S}/><path d="M20 42q8-14 15 0 8-16 15 0 8-16 15 0 7-12 15 2" fill="#e4472f" ${S}/><path d="M24 48q12-9 24-2t28 0" fill="none" stroke="#fff8e6" stroke-width="6" stroke-linecap="round"/><path d="M10 48q40-12 80 0-4 60-40 60T10 48z" fill="#ecc98d" ${S}/><path d="M86 52q-6 48-34 53 22-14 25-55z" fill="#c9974f"/>` }
  ];
  const linie = (d, w, f) => `<path d="${d}" fill="none" stroke="${f || T}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  function beine(f) { const l = f.x - 11, r = f.x + 11; return linie(`M${l} ${f.u - 3}v17M${r} ${f.u - 3}v17`, 5.500) + `<path d="M${l + 4} 129h-15q0-9 9-9h6zM${r - 4} 129h15q0-9-9-9h-6z" fill="${f.h}" stroke="${T}" stroke-width="4" stroke-linejoin="round"/>`; }
  function arme(f, w) {
    const l = f.x - f.b, r = f.x + f.b, y = f.y + 12, hand = (x, z) => `<circle cx="${x}" cy="${z}" r="5.500" fill="#fff8e6" stroke="${T}" stroke-width="4"/>`;
    if (w === 'jubel') return linie(`M${l} ${y}q-14-4-15-26M${r} ${y}q14-4 15-26`, 5.500) + hand(l - 15, y - 28) + hand(r + 15, y - 28);
    if (w === 'prost') return linie(`M${l} ${y}q-14 4-9 16M${r} ${y}q15 0 14-20`, 5.500) + hand(l - 8, y + 17) + `<g transform="translate(${r + 14} ${y - 26})"><path d="M-9-14H9L6 8H-6z" fill="#ffcf5a" stroke="${T}" stroke-width="4" stroke-linejoin="round"/><path d="M-9-14H9l-1 6H-8z" fill="#fff8e6"/></g>` + hand(r + 14, y - 20);
    return linie(`M${l} ${y}q-14 4-9 17M${r} ${y}q14 4 9 17`, 5.500) + hand(l - 8, y + 18) + hand(r + 8, y + 18);
  }
  function gesicht(f, w) {
    const { x, y } = f, wangen = `<ellipse cx="${x - 18}" cy="${y + 8}" rx="5" ry="3.500" fill="#ff5d5d" opacity="${w === 'schwips' || w === 'prost' ? .85 : .4}"/><ellipse cx="${x + 18}" cy="${y + 8}" rx="5" ry="3.500" fill="#ff5d5d" opacity="${w === 'schwips' || w === 'prost' ? .85 : .4}"/>`;
    const auge = e => `<ellipse cx="${e}" cy="${y}" rx="4.800" ry="6" fill="${T}"/><circle cx="${e + 1.600}" cy="${y - 2.200}" r="1.900" fill="#fff"/>`;
    if (w === 'jubel') return wangen + linie(`M${x - 16} ${y + 2}q5-8 10 0M${x + 6} ${y + 2}q5-8 10 0`, 4) + `<path d="M${x - 9} ${y + 7}h18q-1 13-9 13t-9-13z" fill="#7a1420" stroke="${T}" stroke-width="3.500" stroke-linejoin="round"/><path d="M${x - 5} ${y + 17}q5-5 10 0-5 5-10 0z" fill="#ff7b7b"/>`;
    if (w === 'schwips') return wangen + linie(`M${x - 16} ${y - 4}l9 8M${x - 7} ${y - 4}l-9 8M${x + 7} ${y - 4}l9 8M${x + 16} ${y - 4}l-9 8`, 3.800) + linie(`M${x - 10} ${y + 13}q3.500-6 7 0t7 0 7 0`, 4);
    if (w === 'prost') return wangen + auge(x - 11) + linie(`M${x + 6} ${y + 1}q5-7 10 0`, 4) + `<path d="M${x - 8} ${y + 8}h16q-1 10-8 10t-8-10z" fill="#7a1420" stroke="${T}" stroke-width="3.500" stroke-linejoin="round"/>`;
    return wangen + `<g class="augen">${auge(x - 11)}${auge(x + 11)}</g>` + linie(`M${x - 8} ${y + 10}q8 9 16 0`, 4);
  }
  const glanz = f => linie(`M${f.x - f.b * .780 + (f.b < 22 ? 3 : 0)} ${f.y - 12}v${f.b < 22 ? 8 : 20}`, 4.500, '#fff').replace('/>', ' opacity=".6"/>');
  const innen = (i, w) => { const f = F[i]; const koerper = beine(f) + arme(f, w) + f.d; return `<g class="halo">${koerper}</g>` + koerper + glanz(f) + gesicht(f, w); };
  const svg = (i, k, w) => `<svg class="${k || 'fig'}" viewBox="-14 -6 134 140" aria-hidden="true">${innen(i, w)}</svg>`;
  root.Figuren = { F, innen, svg };
})(globalThis);
