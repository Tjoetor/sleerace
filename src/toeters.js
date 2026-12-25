// Elke gekke slee (sleeen3d.js) heeft zijn eigen toeter (23 dec): je hoort hem als je hem in de garage aantikt, als je er een race mee start en als je iemand
// inhaalt. Allemaal uitgerekend, dus geen bestanden. Hulpjes uit sound.js: tone(t, golf, van, naar, duur, hard, aanzet), burst(t, filter, van, naar, duur,
// hard, q, aanzet), notes(t, golf, [Hz], stap, duur, hard), syl(t, duur, [Hz], [klinkers], hard).
export function toeters({ tone, burst, notes, syl }) {
  const klop = (t, f = 180, p = 0.3) => { tone(t, 'sine', f, f * 0.55, 0.1, p); burst(t, 'lowpass', 1400, 260, 0.09, p, 0.8); };
  const bel = (t, f, p = 0.12, d = 0.5) => { tone(t, 'sine', f, f, d, p); tone(t, 'sine', f * 2.76, f * 2.76, d * 0.5, p * 0.4); };
  const blub = (t, f, p = 0.16) => tone(t, 'sine', f, f * 2.1, 0.09, p);
  const claxon = (t, f, d, p = 0.09) => { tone(t, 'sawtooth', f, f, d, p, 0.02); tone(t, 'square', f * 1.26, f * 1.26, d, p * 0.6, 0.02); };
  const koper = (t, l, stap, d, p = 0.09) => { notes(t, 'sawtooth', l, stap, d, p); notes(t, 'triangle', l, stap, d, p * 1.3); };
  return {
    doos: (t) => { klop(t, 210); klop(t + 0.13, 170); klop(t + 0.22, 240, 0.22); },
    donut: (t) => { tone(t, 'sine', 300, 720, 0.16, 0.2); tone(t + 0.17, 'sine', 420, 980, 0.2, 0.2); },
    banaan: (t) => { tone(t, 'triangle', 420, 1500, 0.28, 0.16); tone(t + 0.3, 'triangle', 1500, 360, 0.34, 0.16); },
    hotdog: (t) => { tone(t, 'sawtooth', 120, 70, 0.3, 0.14); burst(t, 'bandpass', 500, 260, 0.32, 0.4, 2.5); tone(t + 0.34, 'sawtooth', 160, 90, 0.12, 0.12); },
    pizza: (t) => { for (const [i, f] of [659, 659, 784, 784, 988, 988, 1319].entries()) tone(t + i * 0.055, 'triangle', f, f, 0.1, 0.15); },
    eend: (t) => { for (const d of [0, 0.17]) { tone(t + d, 'sawtooth', 520, 330, 0.12, 0.12); burst(t + d, 'bandpass', 1300, 900, 0.12, 0.3, 5); } },
    bad: (t) => { for (let i = 0; i < 8; i++) blub(t + i * 0.06, 340 + (i * 197) % 420); },
    slak: (t) => { syl(t, 0.3, [300, 420], ['o', 'i'], 0.35); burst(t + 0.25, 'bandpass', 300, 3400, 0.5, 0.35, 1.2, 0.03); tone(t + 0.25, 'sawtooth', 90, 420, 0.45, 0.1, 0.03); },
    bed: (t) => { burst(t, 'bandpass', 260, 620, 0.34, 0.45, 4, 0.12); tone(t + 0.5, 'sine', 160, 720, 0.24, 0.24); tone(t + 0.5, 'triangle', 320, 1300, 0.2, 0.1); },
    haai: (t) => { tone(t, 'sawtooth', 58, 104, 0.4, 0.2, 0.05); burst(t, 'lowpass', 240, 900, 0.4, 0.3, 1.2, 0.05); burst(t + 0.42, 'highpass', 2400, 900, 0.06, 0.5, 0.7); klop(t + 0.42, 320, 0.34); },
    kroko: (t) => { for (const d of [0, 0.16, 0.32]) { burst(t + d, 'highpass', 1900, 700, 0.05, 0.5, 0.7); klop(t + d, 300, 0.3); } },
    arren: (t) => { for (let i = 0; i < 9; i++) bel(t + i * 0.075, 2100 + (i % 3) * 260, i % 2 ? 0.05 : 0.09, 0.16); },
    auto: (t) => { tone(t, 'sawtooth', 80, 240, 0.34, 0.16, 0.02); tone(t + 0.34, 'sawtooth', 120, 330, 0.4, 0.16, 0.01); burst(t, 'lowpass', 300, 1400, 0.74, 0.25, 0.9); },
    piano: (t) => { for (const [i, f] of [262, 330, 392, 523, 659, 784, 1047].entries()) { tone(t + i * 0.06, 'triangle', f, f, 0.5, 0.14); tone(t + i * 0.06, 'sine', f * 2, f * 2, 0.25, 0.05); } },
    raket: (t) => { burst(t, 'lowpass', 180, 3800, 0.9, 0.5, 0.9, 0.05); tone(t, 'sawtooth', 60, 400, 0.8, 0.14, 0.05); },
    eenhoorn: (t) => { for (let i = 0; i < 11; i++) tone(t + i * 0.045, 'sine', 1047 * 2 ** ([0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24][i] / 12), 1047 * 2 ** ([0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24][i] / 12), 0.35, 0.09); },
    piraat: (t) => { burst(t, 'lowpass', 1200, 60, 0.5, 0.42, 0.8); tone(t, 'sine', 120, 36, 0.4, 0.36); bel(t + 0.4, 880, 0.12); bel(t + 0.58, 880, 0.12); },
    draak: (t) => { tone(t, 'sawtooth', 170, 62, 0.75, 0.2, 0.06); tone(t, 'sawtooth', 178, 58, 0.75, 0.16, 0.06); burst(t, 'bandpass', 900, 260, 0.8, 0.5, 1.4, 0.06); },
    monster: (t) => { claxon(t, 147, 0.22, 0.12); claxon(t + 0.3, 147, 0.5, 0.12); },
    koets: (t) => koper(t, [523, 523, 523, 784], 0.11, 0.2),
    skislee: (t) => { for (const d of [0, 0.2]) { tone(t + d, 'square', 2350, 2300, 0.15, 0.06); burst(t + d, 'bandpass', 2500, 2300, 0.15, 0.25, 9); } },
    kruiwagen: (t) => { syl(t, 0.6, [150, 130, 118], ['m', 'oe', 'oe'], 0.45); bel(t + 0.62, 740, 0.1, 0.3); },
    ketel: (t) => { for (let i = 0; i < 6; i++) blub(t + i * 0.09, 180 + (i * 131) % 200, 0.2); notes(t + 0.1, 'triangle', [622, 587, 554, 523], 0.09, 0.2, 0.1); },
    ijsblok: (t) => { bel(t, 1760, 0.14); bel(t + 0.09, 2349, 0.12); bel(t + 0.18, 2794, 0.1); },
    tapijt: (t) => { for (const [i, f] of [587, 622, 740, 784, 740, 622, 587].entries()) tone(t + i * 0.085, 'triangle', f, f * (i === 6 ? 0.98 : 1), i === 6 ? 0.4 : 0.1, 0.16); },
    hoorn: (t) => { tone(t, 'sawtooth', 147, 147, 0.45, 0.13, 0.06); tone(t, 'triangle', 147, 147, 0.45, 0.2, 0.06); tone(t + 0.45, 'sawtooth', 220, 220, 0.6, 0.13, 0.04); tone(t + 0.45, 'triangle', 220, 220, 0.6, 0.2, 0.04); },
    zwaan: (t) => { for (const [i, f] of [784, 988, 988, 740, 988, 988].entries()) bel(t + i * 0.13, f, i % 3 ? 0.07 : 0.13, 0.25); },
    kampioen: (t) => koper(t, [392, 523, 659, 784, 659, 784], 0.1, 0.22, 0.1),
    bot: (t) => { for (const [i, f] of [880, 1047, 784, 1175, 988].entries()) { tone(t + i * 0.08, 'triangle', f, f, 0.07, 0.2, 0.002); burst(t + i * 0.08, 'bandpass', f * 2, f * 2, 0.03, 0.3, 4, 0.002); } },
    ufo: (t) => { for (let i = 0; i < 6; i++) tone(t + i * 0.13, 'sine', i % 2 ? 620 : 980, i % 2 ? 980 : 620, 0.13, 0.15, 0.01); },
    // sleebellen: E E E, E E E (Jingle Bells, 1857), met een rinkel op elke tel
    // een berg munten die rinkelt, en dan een klein fanfaartje
    schat: (t) => { for (let i = 0; i < 12; i++) bel(t + i * 0.035, 1700 + (i * 379) % 1900, 0.08, 0.14); koper(t + 0.36, [523, 659, 784, 1047], 0.075, 0.2, 0.07); },
    bella: (t) => { bel(t, 1047, 0.2, 0.6); bel(t + 0.17, 880, 0.16, 0.6); syl(t + 0.3, 1.0, [185, 218, 140], ['m', 'oe', 'oe'], 0.6); },
    // een stenen deksel dat openschuift, en wie eronder lag, wordt wakker
    sarco: (t) => { burst(t, 'lowpass', 260, 520, 0.5, 0.5, 1.2, 0.05); burst(t + 0.05, 'bandpass', 900, 1500, 0.42, 0.16, 5, 0.05); for (const [i, f] of [330, 349, 415, 349, 330].entries()) tone(t + 0.34 + i * 0.1, 'triangle', f, f, i === 4 ? 0.4 : 0.11, 0.18); syl(t + 0.5, 0.75, [110, 190, 95], ['oe', 'a', 'oe'], 0.5, 0.2); },
    // krak, krak: een kopje uit het ei, en een heel klein brulletje
    dinoei: (t) => { for (const [d, f] of [[0, 2600], [0.11, 3300]]) { burst(t + d, 'bandpass', f, f * 0.5, 0.05, 0.5, 2, 0.001); tone(t + d, 'triangle', 900, 520, 0.05, 0.2, 0.001); } syl(t + 0.26, 0.16, [620, 880], ['i', 'i'], 0.4, 0.1); syl(t + 0.46, 0.5, [430, 640, 330], ['oe', 'a', 'a'], 0.5, 0.35); },
    // het deuntje van de ijskar, een beetje vals, en dan een lik
    ijsje: (t) => { for (const [i, f] of [1047, 1319, 1568, 1319, 1760, 1568].entries()) { bel(t + i * 0.12, f, i === 5 ? 0.12 : 0.08, i === 5 ? 0.5 : 0.16); tone(t + i * 0.12, 'triangle', f / 2, f / 2, 0.08, 0.1, 0.002); } syl(t + 0.86, 0.36, [300, 460, 280], ['m', 'a', 'm'], 0.45, 0.1); },
    // boe-oe-oe, en dan giechelt het
    kermisspook: (t) => { syl(t, 0.75, [240, 430, 210], ['oe', 'oe', 'oe'], 0.55, 0.3); tone(t, 'sine', 480, 300, 0.75, 0.08, 0.05); for (const [i, f] of [620, 700, 560, 760].entries()) syl(t + 0.84 + i * 0.09, 0.07, [f, f * 0.86], ['i', 'i'], 0.32, 0.1); },
    rendier: (t) => { for (const i of [0, 1, 2, 4, 5, 6]) { const u = t + i * 0.13; tone(u, 'triangle', 1319, 1319, i % 4 === 2 ? 0.3 : 0.12, 0.2, 0.002); tone(u, 'sine', 2637, 2637, 0.1, 0.08, 0.002); burst(u, 'highpass', 7200, 7200, 0.05, 0.14, 1, 0.001); } },
  };
}
