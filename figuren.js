/* Elf eigene Figuren: lauter Getränke mit Gesicht, und ein Döner. Reines SVG, Feld 100 × 120. */
(function (root) {
  'use strict';
  const S = 'stroke="#1b1a17" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"';
  const F = [
    { name: 'Bierkrug', farbe: '#f2a51f', y: 66, x: 45, d: `<path d="M74 46h12q9 0 9 10v18q0 10-9 10H74" fill="none" ${S}/><path d="M16 38h58v64q0 6-6 6H22q-6 0-6-6z" fill="#f2a51f" ${S}/><path d="M12 40q-3-14 10-16 6-12 19-7 12-9 21 2 16-1 15 15-1 8-10 7-4 10-11 2-8 6-14 0-9 8-14 0-12 5-16-3z" fill="#fff8e6" ${S}/>` },
    { name: 'Rotwein', farbe: '#b3273f', y: 44, x: 50, d: `<path d="M50 74v28M30 106h40" fill="none" ${S}/><path d="M24 14h52q8 60-26 60T24 14z" fill="#fbeee6" ${S}/><path d="M24 32h52q-1 42-26 42T24 32z" fill="#d8455c" ${S}/>` },
    { name: 'Martini', farbe: '#7fbf5a', y: 36, x: 50, d: `<path d="M50 68v34M30 106h40" fill="none" ${S}/><path d="M8 18h84L50 70z" fill="#d6ecb4" ${S}/><path d="M66 24 86 4" fill="none" ${S}/><circle cx="83" cy="9" r="7" fill="#7fbf5a" ${S}/>` },
    { name: 'Kurzer', farbe: '#38b6c9', y: 74, x: 50, d: `<path d="M22 36h56l-8 72H30z" fill="#e9fbfd" ${S}/><path d="M24.500 54h51l-6 54h-39z" fill="#6fd6e4" ${S}/>` },
    { name: 'Bierflasche', farbe: '#2e8b57', y: 78, x: 50, d: `<path d="M40 16h20v22q14 8 14 26v38q0 6-6 6H32q-6 0-6-6V64q0-18 14-26z" fill="#3fa56c" ${S}/><path d="M37 8h26v12H37z" fill="#f4d35e" ${S}/><path d="M26 64h48v30H26z" fill="#f3e6c8" ${S}/>` },
    { name: 'Dose', farbe: '#e4572e', y: 66, x: 50, d: `<path d="M26 24h48l6 10v64l-6 10H26l-6-10V34z" fill="#ef7a55" ${S}/><path d="M22 34h56M22 98h56M42 16h16v8H42z" fill="#d9d9d9" ${S}/>` },
    { name: 'Sekt', farbe: '#e7c65a', y: 50, x: 50, d: `<path d="M50 84v18M32 106h36" fill="none" ${S}/><path d="M34 8h32q6 78-16 78T34 8z" fill="#fff8e6" ${S}/><path d="M33.500 26h33q2 60-16.500 60T33.500 26z" fill="#f5dc84" ${S}/>` },
    { name: 'Longdrink', farbe: '#f27ca2', y: 72, x: 50, d: `<path d="M56 30 70 4h14" fill="none" ${S}/><path d="M24 28h52l-4 80H28z" fill="#ffe3ec" ${S}/><path d="M25.500 46h49l-3 62h-43z" fill="#f79ab8" ${S}/><circle cx="24" cy="28" r="13" fill="#ffd24a" ${S}/>` },
    { name: 'Kaffee', farbe: '#8d5a3a', y: 72, x: 46, d: `<path d="M74 54h8q12 0 12 13T82 80h-8" fill="none" ${S}/><path d="M16 42h60v42q0 22-22 22H38q-22 0-22-22z" fill="#c08a63" ${S}/><path d="M34 32q-6-8 0-14t0-12M56 32q-6-8 0-14t0-12" fill="none" stroke="#f3e6c8" stroke-width="5" stroke-linecap="round"/>` },
    { name: 'Wasser', farbe: '#4a86e8', y: 76, x: 50, d: `<path d="M20 20h60l-6 88H26z" fill="#eaf4ff" ${S}/><path d="M22 44q14-8 28 0t28 0l-4 64H26z" fill="#86b8f7" ${S}/>` },
    { name: 'Döner', farbe: '#c9a063', y: 70, x: 50, d: `<path d="M16 46q2-20 14-18 4-14 18-8 14-10 20 6 16-2 16 20z" fill="#7dbb4f" ${S}/><path d="M22 40q8-12 14 0 8-14 14 0 8-14 14 0 6-10 14 2" fill="#e4572e" ${S}/><path d="M10 48q40-12 80 0-4 60-40 60T10 48z" fill="#e6c48c" ${S}/>` }
  ];
  const gesicht = f => `<circle cx="${f.x - 11}" cy="${f.y}" r="4.500" fill="#1b1a17"/><circle cx="${f.x + 11}" cy="${f.y}" r="4.500" fill="#1b1a17"/><path d="M${f.x - 8} ${f.y + 9}q8 9 16 0" fill="none" stroke="#1b1a17" stroke-width="4" stroke-linecap="round"/>`;
  const innen = i => F[i].d + gesicht(F[i]);
  const svg = (i, k) => `<svg class="${k || 'fig'}" viewBox="-4 -4 108 120" aria-hidden="true">${innen(i)}</svg>`;
  root.Figuren = { F, innen, svg };
})(globalThis);
