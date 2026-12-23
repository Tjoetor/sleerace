// De stem van elke baas (23 dec), en de klappen van het gevecht. Allemaal uitgerekend, dus geen bestanden. Een baas praat geen woorden: hij brabbelt op zijn eigen
// toonhoogte, en de tekstballon (baashud.js) zegt wat het betekent. Hulpjes uit sound.js: tone(t, golf, van, naar, duur, hard, aanzet),
// burst(t, filter, van, naar, duur, hard, q, aanzet), notes(t, golf, [Hz], stap, duur, hard), syl(t, duur, [Hz], [klinkers], hard, hees).
//   geluid 'baas:<wat>' = een klap of een ding      'baas:<wat>:<berg>' = zijn stem: roep, lach, au, boos, ko
// f = toonhoogte, hees 0..1, k = zijn klinkers, n = hoeveel keer ha, stap = hoe snel hij lacht
const STEM = {
  sneeuw: { f: 205, hees: 0.05, k: ['a', 'a'], n: 4, stap: 0.15 },
  boer: { f: 122, hees: 0.3, k: ['o', 'o'], n: 4, stap: 0.19 },
  tover: { f: 470, hees: 0.25, k: ['i', 'e'], n: 7, stap: 0.095 },
  ijs: { f: 84, hees: 0.5, k: ['a', 'o'], n: 3, stap: 0.24 },
  woestijn: { f: 165, hees: 0.15, k: ['o', 'e'], n: 4, stap: 0.18 },
  zwart: { f: 335, hees: 0.3, k: ['e', 'e'], n: 9, stap: 0.075 },
  kermis: { f: 250, hees: 0.08, k: ['a', 'a'], n: 5, stap: 0.14 },
  dino: { f: 74, hees: 0.6, k: ['a', 'a'], n: 3, stap: 0.27 },
  ruimte: { f: 540, hees: 0.02, k: ['i', 'oe'], n: 6, stap: 0.12 },
  wereld: { f: 142, hees: 0.1, k: ['a', 'a'], n: 4, stap: 0.2 },
};
export function baasStemmen({ tone, burst, notes, syl }) {
  const uit = {
    au: (t) => { burst(t, 'lowpass', 2600, 120, 0.22, 0.42, 0.8); tone(t, 'sine', 230, 52, 0.26, 0.3); notes(t + 0.05, 'square', [659, 988, 1319], 0.05, 0.18, 0.1); },
    ko: (t) => { burst(t, 'lowpass', 2200, 50, 0.9, 0.36, 0.8); tone(t, 'sine', 170, 32, 0.8, 0.26); tone(t + 0.12, 'sine', 420, 2400, 1.2, 0.12, 0.05); notes(t + 0.3, 'square', [523, 659, 784, 1047, 1319, 1568], 0.075, 0.26, 0.1); burst(t + 0.3, 'highpass', 5200, 8000, 0.9, 0.12, 0.6); },
    ketst: (t) => { tone(t, 'square', 2100, 1500, 0.07, 0.1, 0.002); tone(t, 'triangle', 3150, 2900, 0.22, 0.1, 0.002); burst(t, 'highpass', 3600, 1800, 0.07, 0.3, 1.2, 0.002); },
    terug: (t) => { burst(t, 'bandpass', 500, 4200, 0.3, 0.42, 1.1); tone(t, 'triangle', 260, 1200, 0.24, 0.2); notes(t + 0.1, 'square', [784, 1175], 0.06, 0.14, 0.09); },
    gooi: (t) => { burst(t, 'bandpass', 420, 2400, 0.26, 0.34, 1.2, 0.02); tone(t, 'sine', 190, 430, 0.2, 0.12); },
    plons: (t) => { burst(t, 'lowpass', 1500, 130, 0.22, 0.46, 0.9); tone(t, 'sine', 180, 70, 0.14, 0.24); },
    spulstuk: (t) => { burst(t, 'bandpass', 2400, 700, 0.12, 0.42, 1.1); notes(t + 0.02, 'triangle', [880, 1320], 0.05, 0.12, 0.13); },
    spat: (t) => { burst(t, 'lowpass', 2400, 180, 0.3, 0.6, 0.9); burst(t + 0.04, 'bandpass', 900, 260, 0.34, 0.36, 2.2); tone(t, 'sine', 260, 60, 0.2, 0.3); },
    bonk: (t) => { tone(t, 'sine', 300, 90, 0.2, 0.42); tone(t, 'square', 180, 110, 0.12, 0.12); burst(t, 'lowpass', 1300, 260, 0.13, 0.4, 0.8); },
    kwaak: (t) => { syl(t, 0.2, [290, 200], ['o', 'a'], 0.5, 0.5); },
    kikker: (t) => { notes(t, 'triangle', [1319, 988, 740, 554, 415], 0.05, 0.2, 0.14); burst(t, 'bandpass', 600, 2800, 0.4, 0.3, 1); syl(t + 0.3, 0.26, [290, 190], ['o', 'a'], 0.5, 0.5); },
    ontkikker: (t) => { notes(t, 'triangle', [415, 554, 740, 988, 1319], 0.05, 0.2, 0.14); burst(t, 'bandpass', 700, 3200, 0.36, 0.24, 1); },
    snuif: (t) => { for (const d of [0, 0.3]) { burst(t + d, 'bandpass', 620, 1500, 0.16, 0.5, 1.3, 0.03); burst(t + d + 0.16, 'lowpass', 500, 160, 0.1, 0.36, 1); } },
    stoot: (t) => { burst(t, 'bandpass', 300, 1900, 0.24, 0.5, 1, 0.01); for (let i = 0; i < 4; i++) burst(t + i * 0.055, 'lowpass', 420, 120, 0.05, 0.44, 0.9); },
    mis: (t) => { tone(t, 'triangle', 900, 180, 0.4, 0.18); burst(t + 0.26, 'lowpass', 900, 60, 0.4, 0.56, 0.8); },
    brul: (t) => { syl(t, 0.95, [80, 150, 175, 90], ['o', 'a', 'a', 'a'], 0.8, 0.6); burst(t, 'lowpass', 400, 1500, 0.95, 0.5, 0.8, 0.2); },
    hap: (t) => { burst(t, 'bandpass', 1100, 260, 0.09, 0.8, 1.2, 0.002); tone(t, 'square', 190, 70, 0.1, 0.2, 0.002); burst(t + 0.05, 'lowpass', 700, 70, 0.3, 0.6, 0.8); },
    kantel: (t) => { tone(t, 'sine', 220, 660, 0.5, 0.26, 0.05); tone(t + 0.05, 'sawtooth', 110, 55, 0.8, 0.12, 0.05); for (let i = 0; i < 6; i++) tone(t + i * 0.1, 'sine', 700 + (i % 2) * 260, 760 + (i % 2) * 180, 0.1, 0.1); burst(t, 'bandpass', 240, 1600, 0.8, 0.36, 1.2, 0.1); },   // de zwaartekracht schuift
    laser: (t) => { for (const d of [0, 0.13, 0.26]) tone(t + d, 'square', 1900, 260, 0.12, 0.12, 0.002); burst(t, 'highpass', 5200, 2200, 0.3, 0.22, 0.9); tone(t + 0.3, 'sawtooth', 130, 120, 0.5, 0.09); },
    bots: (t) => { tone(t, 'sine', 150, 70, 0.12, 0.34); burst(t, 'lowpass', 900, 200, 0.1, 0.32, 0.8); },
    intro: (t) => { for (const [d, f, l] of [[0, 130.8, 0.2], [0.24, 130.8, 0.2], [0.48, 155.6, 0.2], [0.72, 98, 0.9]]) { tone(t + d, 'sawtooth', f, f, l, 0.13, 0.02); tone(t + d, 'sawtooth', f * 1.5, f * 1.5, l, 0.07, 0.02); tone(t + d, 'sine', f / 2, f / 2, l, 0.3, 0.02); burst(t + d, 'lowpass', 300, 60, 0.18, 0.4, 0.8); } },
    klaar: (t) => { notes(t, 'square', [784, 1047], 0.06, 0.14, 0.08); burst(t, 'highpass', 4800, 7600, 0.2, 0.08, 0.6); },   // zijn pantser springt open
    win: (t) => { notes(t, 'square', [523, 523, 523, 659, 784, 659, 784, 1047], 0.115, 0.2, 0.1); notes(t, 'triangle', [262, 262, 262, 330, 392, 330, 392, 523], 0.115, 0.26, 0.16); tone(t + 0.92, 'triangle', 1047, 1047, 0.8, 0.14); tone(t + 0.92, 'sawtooth', 262, 262, 0.8, 0.09); burst(t + 0.92, 'highpass', 4800, 8200, 1, 0.13, 0.6); },
    verlies: (t) => { for (const [d, f, l] of [[0, 311, 0.26], [0.32, 294, 0.26], [0.64, 277, 0.26], [0.96, 262, 0.95]]) { tone(t + d, 'sawtooth', f, f * (l > 0.5 ? 0.9 : 1), l, 0.12, 0.03); tone(t + d, 'triangle', f, f * (l > 0.5 ? 0.9 : 1), l, 0.16, 0.03); } },
  };
  for (const id in STEM) {
    const { f, hees, k, n, stap } = STEM[id];
    uit['lach:' + id] = (t) => { for (let i = 0; i < n; i++) { const p = f * (1.35 - i * 0.055); syl(t + i * stap, stap * 0.78, [p * 1.1, p * 0.94], k, 0.52, hees); } };
    uit['roep:' + id] = (t) => { syl(t, 0.15, [f * 1.15, f * 1.35], [k[0], 'o'], 0.5, hees); syl(t + 0.19, 0.32, [f * 1.5, f * 1.05], ['a', k[1]], 0.56, hees); };
    uit['au:' + id] = (t) => syl(t + 0.03, 0.46, [f * 1.9, f * 1.35, f * 0.95], ['a', 'a', 'oe'], 0.62, hees);
    uit['boos:' + id] = (t) => { syl(t, 0.62, [f * 0.85, f * 1.2, f * 0.8], ['o', 'a', 'o'], 0.62, Math.min(0.7, hees + 0.35)); burst(t, 'lowpass', 340, 160, 0.6, 0.3, 1.2, 0.05); };
    uit['ko:' + id] = (t) => syl(t + 0.12, 1.5, [f * 1.5, f * 2.5, f * 2.1, f * 1.2], ['a', 'a', 'oe'], 0.62, hees);
  }
  // de Alien praat erbij als een zingende zaag
  for (const [w, l] of Object.entries({ roep: [[0, 640, 1240, 0.18], [0.2, 1240, 760, 0.24]], lach: [[0, 900, 1300, 0.1], [0.14, 1000, 1400, 0.1], [0.28, 1100, 1500, 0.1], [0.42, 1500, 700, 0.3]], au: [[0, 1500, 420, 0.4]], boos: [[0, 300, 900, 0.5]], ko: [[0, 700, 2600, 1.4]] })) { const oud = uit[w + ':ruimte']; uit[w + ':ruimte'] = (t) => { oud(t); for (const [d, a, b, L] of l) tone(t + d, 'sine', a, b, L, 0.13, 0.02); }; }
  return uit;
}
