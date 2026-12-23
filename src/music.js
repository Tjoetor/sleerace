// Muziek, helemaal gemaakt met Web Audio, net als de geluiden in sound.js: geen bestanden.
// - Menu: rustig en vrolijk (100 bpm, C groot): sleebelletjes, warme pad, tokkelmelodie met een echo.
// - Race: snel (148 bpm, D groot / B klein): bas op elke achtste, kick/snare/hihat, een felle lead. Vier stukken van acht maten (A B A2 C,
//   C is een break), en elke ronde daarna een toon hoger of terug: zo hoor je in een race van 1,5 tot 3 minuten geen herhaling op herhaling.
//   setIntensity(0..1) legt er een laag over voor het laatste stuk: 16e-hihats, een snel arpeggio en meer kick.
// - Stingers: GO, finish (plaats 1, 2, 3) en een troostdeuntje voor de rest.
// De planner rekent steeds 0,15 s vooruit in AudioContext-tijd (een timer om de 30 ms plus elk beeld), zodat de maat nooit verloopt of hapert,
// ook niet als een beeld eens traag is. Per 16e maar een paar oscillators: licht genoeg voor een iPhone.
//
// musicCore(ctx, out) werkt ook op een OfflineAudioContext: zo rekent test/muziek.mjs de stukken uit (renderMusic) en maakt het een wav.

const KEY = 'sleerace.muziek';
export const MUSIC_VOL = 0.3;   // onder de effecten

// ---- noten ----
const PC = { C: 0, 'C#': 1, Db: 1, D: 2, 'D#': 3, Eb: 3, E: 4, F: 5, 'F#': 6, Gb: 6, G: 7, 'G#': 8, Ab: 8, A: 9, 'A#': 10, Bb: 10, B: 11 };
const midi = (s) => { const m = /^([A-G][#b]?)(\d)$/.exec(s); if (!m) throw new Error('noot? ' + s); return PC[m[1]] + 12 * (+m[2] + 1); };
const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
// melodie: "F#5/2 r/2 ..." = noot/lengte in 16en, r = rust. Geeft per 16e [midi, lengte] of niets.
export function parseMel(str) {
  const out = [];
  for (const tok of str.trim().split(/\s+/)) { const [n, l] = tok.split('/'), len = +l; out.push(n === 'r' ? null : [midi(n), len]); for (let i = 1; i < len; i++) out.push(null); }
  return out;
}
// akkoorden: "Bm G D A" -> [grondtoon (midi, octaaf 2), mineur?]
const parseChords = (str) => str.trim().split(/\s+/).map((c) => { const m = /^([A-G][#b]?)(m?)$/.exec(c); return [PC[m[1]] + 36, !!m[2]]; });
const triad = ([r, mi]) => [r, r + (mi ? 3 : 4), r + 7];

// ---- de stukken ----
const MENU = {
  bpm: 100, order: ['A', 'B', 'A2', 'B'],
  sec: {
    A: { chords: 'C Am F G C Am F G', mel:
      'E5/2 G5/2 C6/2 G5/2 E5/4 D5/2 E5/2  C5/2 E5/2 A5/4 G5/4 E5/4  F5/2 A5/2 C6/2 A5/2 G5/4 F5/2 E5/2  D5/4 G5/4 B4/4 r/4 ' +
      'E5/2 G5/2 C6/2 G5/2 E5/4 G5/2 C6/2  E6/4 D6/2 C6/2 A5/4 r/4  F5/2 A5/2 C6/2 D6/2 C6/2 A5/2 G5/2 F5/2  D5/2 E5/2 F5/2 G5/2 B5/4 r/4' },
    B: { chords: 'F G Em Am F G C C', mel:
      'A5/6 G5/2 F5/4 C5/4  B5/6 A5/2 G5/4 D5/4  G5/4 E5/2 G5/2 B5/4 G5/4  A5/8 r/4 E5/2 G5/2 ' +
      'A5/4 C6/4 A5/4 F5/4  G5/2 A5/2 B5/2 D6/2 B5/4 G5/4  C6/4 G5/2 E5/2 D5/4 E5/4  C5/8 r/8' },
  },
};
MENU.sec.A2 = { ...MENU.sec.A, bell: true };   // tweede keer speelt een klokkenspel de melodie

const RACE = {
  bpm: 148, order: ['A', 'B', 'A2', 'C'],
  sec: {
    A: { chords: 'Bm G D A Bm G D A', mel:
      'F#5/2 F#5/2 r/1 F#5/1 E5/2 D5/2 E5/2 F#5/4  G5/2 F#5/2 E5/2 D5/2 B4/4 r/4  A4/2 D5/2 F#5/2 A5/2 G5/2 F#5/2 E5/2 D5/2  E5/4 C#5/2 A4/2 E5/6 r/2 ' +
      'F#5/2 F#5/2 r/1 F#5/1 E5/2 D5/2 E5/2 B5/4  B5/2 A5/2 G5/2 F#5/2 E5/2 D5/2 B4/4  A4/2 D5/2 F#5/2 A5/2 B5/2 A5/2 F#5/2 D5/2  E5/2 F#5/2 G5/2 E5/2 C#5/4 E5/4' },
    B: { chords: 'G A F#m Bm G A Bm Bm', mel:
      'B5/6 A5/2 G5/4 D5/4  C#6/6 B5/2 A5/4 E5/4  A5/4 F#5/2 A5/2 C#6/4 A5/4  B5/8 r/4 F#5/2 A5/2 ' +
      'B5/6 A5/2 G5/4 B5/4  C#6/4 D6/4 E6/4 C#6/4  D6/6 C#6/2 B5/4 F#5/4  B5/12 r/4' },
    C: { chords: 'Em G D A Em G D A', brk: true, mel:
      'E5/1 r/1 E5/1 r/1 G5/2 B5/2 r/2 A5/2 G5/2 E5/2  D5/2 r/2 D5/2 G5/2 r/2 B5/2 A5/4  F#5/1 r/1 F#5/1 r/1 A5/2 D6/2 r/2 C#6/2 B5/2 A5/2  E5/4 r/4 C#5/2 E5/2 A5/4 ' +
      'E5/1 r/1 E5/1 r/1 G5/2 B5/2 r/2 A5/2 G5/2 E5/2  D5/2 r/2 D5/2 G5/2 r/2 B5/2 A5/4  F#5/1 r/1 F#5/1 r/1 A5/2 D6/2 r/2 C#6/2 B5/2 A5/2  E5/2 F#5/2 G5/2 A5/2 B5/2 C#6/2 D6/2 E6/2' },
  },
};
RACE.sec.A2 = { ...RACE.sec.A, dbl: true };   // tweede keer met een klokje een octaaf hoger erbij
for (const th of [MENU, RACE]) for (const k in th.sec) { const s = th.sec[k]; if (typeof s.chords === 'string') s.chords = parseChords(s.chords); if (typeof s.mel === 'string') s.mel = parseMel(s.mel); }
export const THEME_INFO = { menu: MENU, race: RACE };   // voor de test: elke melodie moet precies 8 maten zijn

export function musicCore(ctx, dest) {
  const out = ctx.createGain(), duckG = ctx.createGain(); out.gain.value = MUSIC_VOL; out.connect(duckG).connect(dest);
  // echo voor de tokkel en de lead: één vertraging met terugkoppeling, gedeeld
  const dly = ctx.createDelay(1), fb = ctx.createGain(), dlf = ctx.createBiquadFilter(), send = ctx.createGain();
  dlf.type = 'lowpass'; dlf.frequency.value = 2600; fb.gain.value = 0.32; send.gain.value = 1;
  send.connect(dly); dly.connect(dlf).connect(fb).connect(dly); dlf.connect(out);
  const stingBus = ctx.createGain(); stingBus.connect(out);
  const noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  { const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }

  // ---- instrumenten (elk: een paar nodes, die zichzelf stoppen) ----
  // toon met aanslag a, verval naar sus*piek (tijdconstante dec), loslaten na dur
  function tone(bus, t, type, f, dur, peak, o = {}) {
    const a = o.a || 0.005, rel = o.rel || 0.06, os = ctx.createOscillator(), g = ctx.createGain();
    os.type = type; os.frequency.setValueAtTime(f, t); if (o.det) os.detune.value = o.det;
    let n = os;
    if (o.lp) { const fl = ctx.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.setValueAtTime(o.lp, t); fl.Q.value = o.q || 0.7; if (o.lp2) fl.frequency.exponentialRampToValueAtTime(o.lp2, t + (o.lpT || dur)); os.connect(fl); n = fl; }
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(peak, t + a);
    if (o.dec) g.gain.setTargetAtTime(peak * (o.sus || 0), t + a, o.dec);
    g.gain.setTargetAtTime(0, t + Math.max(a, dur), rel / 3);
    n.connect(g).connect(bus); if (o.echo) { const e = ctx.createGain(); e.gain.value = o.echo; g.connect(e).connect(send); }
    os.start(t); os.stop(t + Math.max(a, dur) + rel + 0.02);
  }
  function hit(bus, t, kind, f, dec, peak, q = 0.8, f2) {   // ruisklap door een filter
    const s = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = noise; fl.type = kind; fl.frequency.setValueAtTime(f, t); fl.Q.value = q;
    if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t + dec);
    g.gain.setValueAtTime(peak, t); g.gain.exponentialRampToValueAtTime(0.0005, t + dec);
    s.connect(fl).connect(g).connect(bus); s.start(t, Math.random() * 0.5); s.stop(t + dec + 0.02);
  }
  const kick = (b, t, p = 0.9) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.13); g.gain.setValueAtTime(p, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.32); o.connect(g).connect(b); o.start(t); o.stop(t + 0.34); };
  const snare = (b, t, p = 0.4) => { hit(b, t, 'bandpass', 1900, 0.16, p, 0.7); tone(b, t, 'triangle', 190, 0.02, p * 0.6, { a: 0.002, rel: 0.1 }); };
  const hat = (b, t, p = 0.12, open) => hit(b, t, 'highpass', 7500, open ? 0.14 : 0.04, p, 0.7);
  const bells = (b, t, p) => { hit(b, t, 'bandpass', 7200, 0.09, p, 3); hit(b, t + 0.012, 'highpass', 9500, 0.05, p * 0.6); };   // sleebelletjes
  const crash = (b, t, p = 0.3) => hit(b, t, 'highpass', 4500, 1.3, p, 0.5, 2500);

  // ---- per 16e: wat klinkt er ----
  const steps = {
    menu(b, i, t, k) {
      const sd = 60 / MENU.bpm / 4, bar = Math.floor(i / 16), s = i % 16, sec = MENU.sec[MENU.order[Math.floor(bar / 8) % MENU.order.length]], bb = bar % 8, ch = sec.chords[bb], r = ch[0];
      bells(b, t, s % 4 === 2 ? 0.13 : s % 2 === 0 ? 0.08 : 0.035);
      if (s === 0 || s === 10) kick(b, t, 0.55); if (s === 4 || s === 12) snare(b, t, 0.12);
      if (s === 0) { for (const m of triad(ch)) tone(b, t, 'sawtooth', hz(m + 24), sd * 16, 0.028, { a: 0.25, rel: 0.4, lp: 1100, det: (m % 2 ? 6 : -6) }); }
      const bass = { 0: [r + 12, 5], 6: [r + 12, 2], 8: [r + 19, 4], 12: [r + 24, 3] }[s];
      if (bass) tone(b, t, 'triangle', hz(bass[0]), sd * bass[1] * 0.9, 0.32, { a: 0.006, dec: 0.25, sus: 0.4, rel: 0.08 });
      const n = sec.mel[bb * 16 + s];
      if (n) {
        if (sec.bell) { tone(b, t, 'sine', hz(n[0] + 12), sd * n[1], 0.12, { a: 0.003, dec: 0.25, rel: 0.3, echo: 0.35 }); tone(b, t, 'sine', hz(n[0] + 31), 0.05, 0.03, { a: 0.002, dec: 0.04 }); }
        else tone(b, t, 'square', hz(n[0]), sd * n[1] * 0.95, 0.09, { a: 0.004, dec: 0.12, sus: 0.25, lp: 2400, rel: 0.1, echo: 0.3 });
      }
    },
    count(b, i, t) {   // het aftellen: pad op B klein die opengaat, ruis die stijgt, hihats die luider worden
      if (i === 0) {
        for (const m of [47, 54, 59, 62, 66]) tone(b, t, 'sawtooth', hz(m), 3.4, 0.03, { a: 0.4, rel: 0.3, lp: 300, lp2: 2800, lpT: 3, det: (m % 2 ? 7 : -7) });
        tone(b, t, 'sawtooth', hz(35), 3.4, 0.16, { a: 0.3, rel: 0.2, lp: 200, lp2: 600, lpT: 3 });
        const s = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = noise; s.loop = true; fl.type = 'bandpass'; fl.Q.value = 1.5;
        fl.frequency.setValueAtTime(400, t); fl.frequency.exponentialRampToValueAtTime(6000, t + 3); g.gain.setValueAtTime(0.001, t); g.gain.exponentialRampToValueAtTime(0.12, t + 3); g.gain.setTargetAtTime(0, t + 3.05, 0.05);
        s.connect(fl).connect(g).connect(b); s.start(t); s.stop(t + 3.4);
      }
      if (i % 2 === 0 && i < 64) hat(b, t, 0.03 + Math.min(1, i / 20) * 0.09);
      if (i % 4 === 0 && i < 64) kick(b, t, 0.15 + Math.min(1, i / 20) * 0.25);
    },
    race(b, i, t, k) {
      const sd = 60 / RACE.bpm / 4, bar = Math.floor(i / 16), s = i % 16, secN = Math.floor(bar / 8), sec = RACE.sec[RACE.order[secN % 4]];
      const tr = Math.floor(secN / 4) % 2 ? 2 : 0, bb = bar % 8, ch = sec.chords[bb], r = ch[0] + tr, lastBar = bb === 7;
      // drums
      if (s === 0 && bb === 0) crash(b, t, 0.22);
      if (sec.brk) {
        if (s === 0 || s === 8 || (lastBar && s % 4 === 0) || (k > 0.3 && s % 4 === 0)) kick(b, t, 0.8);
        if (s === 12) snare(b, t, 0.35);
        hat(b, t, s % 2 ? 0.035 : 0.07);
      } else {
        if (s % 4 === 0 || (k > 0.5 && s === 14)) kick(b, t, 0.85);
        if (s === 4 || s === 12) snare(b, t, 0.42);
        if (s % 4 === 2) hat(b, t, 0.13, true); else if (s % 2 === 0 || k > 0.05) hat(b, t, s % 2 ? 0.07 * k : 0.06);
      }
      if (lastBar && s >= 12 && !(sec.brk && s === 12)) snare(b, t, 0.16 + (s - 12) * 0.07);   // roffel naar het volgende stuk
      // bas
      if (sec.brk) { if (s % 4 === 0) tone(b, t, 'sawtooth', hz(r), sd * 3, 0.26, { a: 0.004, dec: 0.15, sus: 0.3, lp: 500, lp2: 200, lpT: 0.3, rel: 0.05 }); }
      else if (s % 2 === 0) tone(b, t, 'sawtooth', hz(s % 4 === 2 ? r + 12 : r), sd * 1.7, 0.24, { a: 0.003, dec: 0.08, sus: 0.35, lp: 900, lp2: 260, lpT: 0.15, rel: 0.04 });
      // pad
      if (s === 0) for (const m of triad([r, ch[1]])) tone(b, t, 'sawtooth', hz(m + 24), sd * 15, sec.brk ? 0.035 : 0.022, { a: 0.06, rel: 0.15, lp: sec.brk ? 1400 : 1800, det: (m % 2 ? 8 : -8) });
      // lead
      const n = sec.mel[bb * 16 + s];
      if (n) {
        const f = hz(n[0] + tr), d = sd * n[1] * 0.92;
        tone(b, t, 'square', f, d, 0.07, { a: 0.004, dec: 0.2, sus: 0.6, lp: 3200, rel: 0.06, echo: 0.18 });
        tone(b, t, 'sawtooth', f, d, 0.05, { a: 0.004, dec: 0.2, sus: 0.6, lp: 3600, det: 9, rel: 0.06 });
        if (sec.dbl) tone(b, t, 'sine', f * 2, Math.min(d, 0.25), 0.05, { a: 0.002, dec: 0.1, rel: 0.1 });
      }
      // laatste stuk: snel arpeggio
      if (k > 0.05) { const tri = triad([r, ch[1]]), m = [tri[0], tri[1], tri[2], tri[0] + 12][s % 4] + 36 + (s >= 8 ? 12 : 0); tone(b, t, 'square', hz(m), sd * 0.6, 0.065 * k, { a: 0.002, dec: 0.04, sus: 0.2, lp: 4000, rel: 0.03 }); }
    },
  };

  // ---- stingers (los van de lopende muziek) ----
  const STING = {
    go(t) {
      crash(stingBus, t, 0.22); kick(stingBus, t, 0.4);
      for (const m of [50, 62, 66, 69, 74]) tone(stingBus, t, 'sawtooth', hz(m), 0.32, 0.06, { a: 0.006, dec: 0.2, sus: 0.5, lp: 4500, lp2: 900, lpT: 0.4, rel: 0.2, det: (m % 2 ? 8 : -8) });
      return 1.4;
    },
    win(t, place = 1) {   // ta-ta-ta-taaa in D, plaats 1 met fonkeling erachter
      const q = 0.1, sq = (m, at, d, p = 0.09) => { tone(stingBus, at, 'square', hz(m), d, p, { a: 0.004, dec: 0.3, sus: 0.6, lp: 3500, rel: 0.12, echo: 0.2 }); tone(stingBus, at, 'sawtooth', hz(m), d, p * 0.6, { a: 0.004, lp: 3000, det: 10, rel: 0.12 }); };
      for (let i = 0; i < 6; i++) snare(stingBus, t + i * q * 0.5, 0.1 + i * 0.03);
      const run = place === 3 ? [69, 74] : [69, 74, 78];
      run.forEach((m, i) => sq(m, t + i * q, q * 0.85));
      const t1 = t + run.length * q;
      sq(81, t1, q * 1.6); sq(78, t1 + q * 2, q * 0.8);
      const t2 = t1 + q * 3; crash(stingBus, t2, 0.3); kick(stingBus, t2);
      sq(place === 1 ? 86 : 81, t2, 1.1, 0.1);
      for (const m of [50, 62, 66, 69]) tone(stingBus, t2, 'sawtooth', hz(m), 1.1, 0.045, { a: 0.01, rel: 0.5, lp: 2200, det: (m % 2 ? 8 : -8) });
      tone(stingBus, t2, 'triangle', hz(38), 1.0, 0.3, { a: 0.005, dec: 0.4, sus: 0.4, rel: 0.3 });
      if (place === 1) [86, 90, 93, 98, 93, 98, 102].forEach((m, i) => tone(stingBus, t2 + 0.35 + i * 0.07, 'sine', hz(m), 0.2, 0.06, { a: 0.002, dec: 0.12, rel: 0.2, echo: 0.4 }));
      return t2 - t + 1.8;
    },
    conso(t) {   // "goed geprobeerd": rustig omlaag en dan vrolijk naar huis
      const p = (m, at, d) => tone(stingBus, at, 'triangle', hz(m), d, 0.18, { a: 0.006, dec: 0.3, sus: 0.5, rel: 0.15, echo: 0.3 });
      [[78, 0, 0.2], [76, 0.22, 0.2], [74, 0.44, 0.2], [69, 0.66, 0.4], [71, 1.1, 0.16], [73, 1.28, 0.16], [74, 1.46, 0.9]].forEach(([m, at, d]) => p(m, t + at, d));
      for (const m of [62, 66, 69]) tone(stingBus, t + 1.46, 'sine', hz(m), 0.9, 0.06, { a: 0.03, rel: 0.5 });
      tone(stingBus, t + 1.46, 'triangle', hz(38), 0.8, 0.22, { a: 0.01, dec: 0.4, sus: 0.4, rel: 0.3 });
      bells(stingBus, t + 1.46, 0.12);
      return 2.8;
    },
  };

  // ---- planner ----
  let cur = null, k = 0; const dead = [];
  const BPM = { menu: MENU.bpm, count: RACE.bpm, race: RACE.bpm };
  function play(name, t, bar = 0) {
    if (cur) { cur.bus.gain.cancelScheduledValues(t); cur.bus.gain.setTargetAtTime(0, t, 0.06); dead.push([cur.bus, t]); }
    cur = null; if (!name) return;
    const bus = ctx.createGain(); bus.connect(out);
    bus.gain.setValueAtTime(0, t); bus.gain.linearRampToValueAtTime(1, t + (name === 'menu' ? 0.8 : 0.02));
    cur = { name, bus, i: bar * 16, next: t, sd: 60 / BPM[name] / 4 };
    if (name !== 'count') dly.delayTime.setValueAtTime(cur.sd * 3, t);   // echo op een gepunte achtste
  }
  function schedule(until) {
    const now = ctx.currentTime;
    while (dead.length && dead[0][1] < now - 1) { try { dead.shift()[0].disconnect(); } catch (e) { /* al los */ } }
    if (!cur) return;
    if (cur.next < now) { const skip = Math.ceil((now + 0.02 - cur.next) / cur.sd); cur.i += skip; cur.next += skip * cur.sd; }   // achtergebleven (tabblad weg, toestel op slot): overslaan, niet inhalen
    while (cur.next < until) { steps[cur.name](cur.bus, cur.i, cur.next, k); cur.i++; cur.next += cur.sd; }
  }
  function sting(name, t, arg) { return STING[name] ? STING[name](t, arg) : 0; }
  function duck(depth, dur) { const t = ctx.currentTime, g = duckG.gain; g.cancelScheduledValues(t); g.setTargetAtTime(depth, t, 0.03); g.setTargetAtTime(1, t + dur, 0.25); }
  function level(v, t) { out.gain.cancelScheduledValues(t); out.gain.setTargetAtTime(v, t, 0.08); }
  return { play, schedule, sting, duck, level, setIntensity: (v) => { k = Math.max(0, Math.min(1, +v || 0)); }, playing: () => (cur ? cur.name : null), out };
}

// Muziek in het spel: hangt aan de AudioContext van sound.js (attach bij de eerste aanraking) en volgt de spelstand via update().
export function createMusic() {
  let on = true; try { on = localStorage.getItem(KEY) !== 'uit'; } catch (e) { /* geen opslag */ }
  let sfx = true, ctx = null, core = null, timer = 0, want = null, pend = null, last = null, k = 0;
  const live = () => !!(core && on && sfx);
  const run = () => { if (!timer && typeof setInterval !== 'undefined') timer = setInterval(tickNow, 30); };
  const halt = () => { if (timer) clearInterval(timer); timer = 0; };
  function tickNow() { if (!live() || ctx.state !== 'running') return; if (pend && ctx.currentTime >= pend[1]) { const n = pend[0]; pend = null; go(n); } core.schedule(ctx.currentTime + 0.15); }
  // Echte muziek (ElevenLabs Music via Higgsfield, Andy koos 23 dec menu A en race B; race daarna in dezelfde stijl verlengd tot 83 s lus): docs/assets/muziek/*.mp3, geladen na de eerste
  // aanraking. Menu en race herhalen naadloos tussen loopStart en loopEnd (de overgang is in het bestand zelf al overgevloeid; de race
  // begint met een rustiger intro die één keer speelt, al tijdens het aftellen). Zolang een bestand er niet is, speelt de oude muziek.
  const FILES = { menu: { loop: [1.0, 27.0], vol: 1.0 }, race: { loop: [4.017, 87.22], vol: 0.7 }, win: { vol: 0.85 }, conso: { vol: 0.85 } };
  const BUF = {}; let filesAsked = false, fileCur = null;
  const fileOf = (name) => (name === 'count' ? 'race' : name);
  function loadFiles() {
    if (filesAsked || typeof fetch === 'undefined' || typeof location === 'undefined') return; filesAsked = true;
    const base = (location.pathname.includes('/grijs/') ? '../' : '') + 'assets/muziek/';
    for (const n of Object.keys(FILES)) {
      fetch(base + n + '.mp3').then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(r.status))).then((ab) => new Promise((ok, no) => { const pr = ctx.decodeAudioData(ab, ok, no); if (pr && pr.catch) pr.catch(no); }))
        .then((b) => { BUF[n] = b; if (want && fileOf(want) === n && live() && (!fileCur || fileCur.name !== n)) { core.play(null, ctx.currentTime + 0.05); filePlay(n); } }).catch(() => {});
    }
  }
  function fileStop(fade = 0.4) {
    if (!fileCur) return; const t = ctx.currentTime, { src, g } = fileCur; fileCur = null;
    g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, fade / 3); try { src.stop(t + fade + 0.1); } catch (e) { /* al gestopt */ }
  }
  function filePlay(n) {
    if (fileCur && fileCur.name === n) return true;
    const b = BUF[n]; if (!b) return false;
    fileStop(); const t = ctx.currentTime + 0.04, src = ctx.createBufferSource(), g = ctx.createGain(), f = FILES[n];
    src.buffer = b; if (f.loop) { src.loop = true; src.loopStart = f.loop[0]; src.loopEnd = Math.min(f.loop[1], b.duration); }
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(f.vol, t + (n === 'menu' ? 0.8 : 0.05)); src.connect(g).connect(core.out); src.start(t);
    fileCur = { name: n, src, g }; return true;
  }
  function go(name) {
    want = name; if (name) pend = null;
    if (!live()) return;
    if (name && BUF[fileOf(name)]) { if (core.playing()) core.play(null, ctx.currentTime + 0.04); filePlay(fileOf(name)); return; }
    if (!name) fileStop();
    if (core.playing() === name) return;
    core.play(name, ctx.currentTime + 0.04); if (name) run();
  }
  function sting(name, arg) {
    if (!live()) return 0;
    if (fileCur && name === 'go') return 0;   // de echte racemuziek heeft zelf een begin
    if (BUF[name]) { const src = ctx.createBufferSource(), g = ctx.createGain(); src.buffer = BUF[name]; g.gain.value = FILES[name].vol; src.connect(g).connect(core.out); src.start(ctx.currentTime + 0.03); return BUF[name].duration; }
    return core.sting(name, ctx.currentTime + 0.03, arg);
  }
  function apply() {
    if (!core) return;
    const t = ctx.currentTime;
    if (live()) { core.level(MUSIC_VOL, t); if (want && !core.playing() && !fileCur) go(want); }
    else { core.level(0, t); core.play(null, t + 0.1); fileStop(0.1); halt(); }
  }
  function setIntensity(v) { k = Math.max(0, Math.min(1, +v || 0)); if (core) core.setIntensity(k); }
  return {
    attach(c, dest) { if (core) return; ctx = c; core = musicCore(c, dest); core.out.gain.value = 0; apply(); loadFiles(); },
    // elk beeld vanuit main.js: de spelstand ('menu', 'count', 'race', 'end'), je plaats en hoe ver je bent (0..1)
    update(state, rank, prog) {
      if (state !== last) {
        const was = last; last = state;
        if (state === 'menu') { if (!(was === 'end' && (pend || want === 'menu'))) go('menu'); }
        else if (state === 'count') go('count');
        else if (state === 'race') { go('race'); if (was === 'count') sting('go'); }
        else if (state === 'end') { go(null); const len = sting(rank >= 1 && rank <= 3 ? 'win' : 'conso', rank) || 0; pend = ['menu', (ctx ? ctx.currentTime : 0) + len + 0.6]; }
      }
      setIntensity(state === 'race' ? (prog - 0.72) / 0.2 : 0);
      tickNow();
    },
    setIntensity,
    duck(depth = 0.5, dur = 0.6) { if (live()) core.duck(depth, dur); },
    setSfx(v) { sfx = !!v; apply(); },
    setOn(v) { on = !!v; try { localStorage.setItem(KEY, on ? 'aan' : 'uit'); } catch (e) { /* geen opslag */ } apply(); },
    isOn: () => on,
    info: () => ({ on, sfx, live: live(), playing: core ? core.playing() : null, file: fileCur ? fileCur.name : null, files: Object.keys(BUF), want, intensity: k }),
    render: renderMusic,
  };
}

// Voor test/muziek.mjs: een script [[tijd, 'play'|'sting'|'k', arg, arg2], ...] uitrekenen op een OfflineAudioContext.
// Geeft piek, rms (ook per seconde) en desgewenst de samples als 16-bit base64.
export async function renderMusic(script, sec, rate = 44100, pcm = false) {
  const off = new OfflineAudioContext(1, Math.ceil(sec * rate), rate), core = musicCore(off, off.destination);
  for (const [t, what, a, b] of script.slice().sort((x, y) => x[0] - y[0])) {
    core.schedule(t);
    if (what === 'play') core.play(a, t, b || 0); else if (what === 'sting') core.sting(a, t, b); else if (what === 'k') core.setIntensity(a);
  }
  core.schedule(sec);
  const d = (await off.startRendering()).getChannelData(0);
  let peak = 0, sum = 0, bad = 0; const perSec = [];
  for (let i = 0, ss = 0, n = 0; i < d.length; i++) { const a = Math.abs(d[i]); if (!(a >= 0)) { bad++; continue; } if (a > peak) peak = a; sum += a * a; ss += a * a; n++; if (n === rate || i === d.length - 1) { perSec.push(+Math.sqrt(ss / n).toFixed(4)); ss = 0; n = 0; } }
  const res = { peak: +peak.toFixed(3), rms: +Math.sqrt(sum / d.length).toFixed(4), perSec, bad };
  if (pcm) { const b = new Uint8Array(d.length * 2); for (let i = 0; i < d.length; i++) { const v = Math.max(-32768, Math.min(32767, Math.round((d[i] || 0) * 32767))); b[2 * i] = v & 255; b[2 * i + 1] = (v >> 8) & 255; } let s = ''; for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode.apply(null, b.subarray(i, i + 8192)); res.pcm = btoa(s); }
  return res;
}
