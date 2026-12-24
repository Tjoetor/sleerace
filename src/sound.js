// Geluid, helemaal gemaakt met Web Audio: geen bestanden, dus niets te laden en niets dat online kan ontbreken.
// - Doorlopend: het glijden over de sneeuw en de wind (luider en hoger met de snelheid), het schrapen van een powerslide, het gebulder van de
//   boost, en het gerommel van de lawine (luider naarmate ze dichter komt).
// - Kort: één geluid per gebeurtenis (aftellen, sprong, crash, item, treffer ...), zie SHOTS.
// Een browser laat pas geluid toe na een aanraking of toets: main.js roept unlock() aan bij de eerste. Op een iPhone zwijgt Web Audio als de
// schakelaar aan de zijkant op stil staat. De keuze aan/uit wordt per toestel bewaard.
//
// buildSounds(ctx, out) werkt ook op een OfflineAudioContext: zo rekent test/geluid.mjs elk geluid uit en kijkt het na of er iets klinkt.

// Echte kinderstemmen (AI, sinds 17 dec allemaal ElevenLabs), als mp3 in src/stemmen/; esbuild zet ze als base64 in het spel (loader .mp3).
import v_avEnd from './stemmen/avEnd.mp3';
import v_boost from './stemmen/boost.mp3';
import v_brakeEmpty from './stemmen/brakeEmpty.mp3';
import v_buried from './stemmen/buried.mp3';
import v_crash from './stemmen/crash.mp3';
import v_fall from './stemmen/fall.mp3';
import v_finish from './stemmen/finish.mp3';
import v_hit from './stemmen/hit.mp3';
import v_item from './stemmen/item.mp3';
import v_jump from './stemmen/jump.mp3';
import v_push from './stemmen/push.mp3';
import v_pushed from './stemmen/pushed.mp3';
import v_raak from './stemmen/raak.mp3';
import v_slip from './stemmen/slip.mp3';
import v_trickland from './stemmen/trickland.mp3';
// ElevenLabs-stemmen (17 dec, Andy koos ze): soms meer dan één versie, dan kiest voice() er telkens één.
import v_jump2 from './stemmen/jump2.mp3';
import v_push2 from './stemmen/push2.mp3';
import v_push3 from './stemmen/push3.mp3';
import v_raak2 from './stemmen/raak2.mp3';
import v_raak3 from './stemmen/raak3.mp3';
import v_jump3 from './stemmen/jump3.mp3';
import v_push4 from './stemmen/push4.mp3';
import v_pushed2 from './stemmen/pushed2.mp3';
import v_raak4 from './stemmen/raak4.mp3';
import v_slip2 from './stemmen/slip2.mp3';
import v_trickland2 from './stemmen/trickland2.mp3';
// Kerstmanpak (17 dec, ElevenLabs): "Ho ho ho!" bij de start, "Ho-ho!" bij een boost, "Ho ho!" als je iemand inhaalt, "Ho ho hooo!" als je wint.
import k_start from './stemmen/kerst-start.mp3';
import k_boost from './stemmen/kerst-boost.mp3';
import k_inhalen from './stemmen/kerst-inhalen.mp3';
import k_winst from './stemmen/kerst-winst.mp3';
const VOICE_MP3 = { avEnd: v_avEnd, boost: v_boost, brakeEmpty: v_brakeEmpty, buried: v_buried, crash: v_crash, fall: v_fall, finish: v_finish, hit: v_hit, item: v_item, jump: v_jump, push: v_push, pushed: v_pushed, raak: v_raak, slip: v_slip, trickland: v_trickland, jump2: v_jump2, push2: v_push2, push3: v_push3, raak2: v_raak2, raak3: v_raak3, jump3: v_jump3, push4: v_push4, pushed2: v_pushed2, raak4: v_raak4, slip2: v_slip2, trickland2: v_trickland2, 'kerst-start': k_start, 'kerst-boost': k_boost, 'kerst-inhalen': k_inhalen, 'kerst-winst': k_winst };

import { createMusic } from './music.js';
import { toeters } from './toeters.js';
import { baasStemmen } from './baasstem.js';
import { GELUID } from './geluidlijst.js';

const KEY = 'sleerace.geluid';

export function buildSounds(ctx, out) {
  // ruis voor wind, sneeuw, klappen: twee seconden, in een lus
  const noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  { const d = noiseBuf.getChannelData(0); let b = 0; for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; b = (b + 0.04 * w) / 1.04; d[i] = w * 0.5 + b * 6; } }   // wit met wat roze erbij
  const env = (g, t, a, peak, d) => { g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); };
  // toon: golfvorm, van f0 naar f1 (Hz) in dur seconden
  const tone = (t, type, f0, f1, dur, peak = 0.2, attack = 0.008) => {
    const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    env(g, t, attack, peak, dur); o.connect(g).connect(out); o.start(t); o.stop(t + attack + dur + 0.05);
  };
  // ruisstoot door een filter dat van f0 naar f1 schuift
  const burst = (t, kind, f0, f1, dur, peak = 0.3, q = 0.8, attack = 0.005) => {
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = noiseBuf; s.loop = true; f.type = kind; f.Q.value = q;
    f.frequency.setValueAtTime(f0, t); if (f1 !== f0) f.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur);
    env(g, t, attack, peak, dur); s.connect(f).connect(g).connect(out); s.start(t, Math.random()); s.stop(t + attack + dur + 0.05);
  };
  const notes = (t, type, list, step, dur, peak = 0.16) => list.forEach((f, i) => tone(t + i * step, type, f, f, dur, peak));
  const C5 = 523.25, E5 = 659.25, G5 = 783.99, C6 = 1046.5, E6 = 1318.5, G6 = 1568;

  // twee bouwstenen voor korte klappen: een reeks tikken, en een houten bonk
  const tikjes = (t, n, gat, f, v, soort = 'bandpass') => { for (let i = 0; i < n; i++) burst(t + i * gat, soort, f + (i * 411) % (f * 0.6), f * 0.7, 0.045, v, 1.2, 0.001); }, bonkje = (t, f, v = 0.5) => tone(t, 'triangle', f, f * 0.45, 0.16, v, 0.001);
  const SHOTS = {
    count: (t) => tone(t, 'square', 440, 440, 0.16, 0.12),
    // je plaats (22 dec): omhoog, omlaag, op kop, kop kwijt; en de laatste meters met een tik per seconde
    plaatsOp: (t) => notes(t, 'triangle', [G5, C6], 0.05, 0.1, 0.1), plaatsNeer: (t) => notes(t, 'triangle', [E5, 392], 0.06, 0.12, 0.09),
    kop: (t) => notes(t, 'square', [C5, E5, G5, C6, E6], 0.055, 0.16, 0.12), kopKwijt: (t) => notes(t, 'square', [E5, C5, 349.2], 0.08, 0.16, 0.12),
    eind: (t) => { tone(t, 'square', 660, 660, 0.12, 0.12); tone(t + 0.16, 'square', 660, 660, 0.12, 0.12); tone(t + 0.32, 'square', 990, 990, 0.3, 0.13); }, tik: (t) => tone(t, 'square', 1320, 1320, 0.05, 0.07),
    go: (t) => { tone(t, 'square', 880, 880, 0.45, 0.14); tone(t, 'triangle', 1320, 1320, 0.45, 0.1); },
    // rijden
    jump: (t) => { tone(t, 'sine', 300, 900, 0.28, 0.2); burst(t, 'bandpass', 700, 2600, 0.3, 0.16); },
    crest: (t) => { tone(t, 'sine', 260, 620, 0.22, 0.14); burst(t, 'bandpass', 600, 1800, 0.25, 0.12); },
    land: (t) => { tone(t, 'sine', 150, 55, 0.16, 0.34); burst(t, 'lowpass', 900, 200, 0.14, 0.2); },
    hop: (t) => tone(t, 'sine', 240, 420, 0.09, 0.1),
    boost: (t) => { burst(t, 'bandpass', 300, 3200, 0.5, 0.26, 1.2, 0.03); tone(t, 'sawtooth', 110, 330, 0.45, 0.09, 0.03); },
    slip1: (t) => tone(t, 'triangle', 620, 700, 0.12, 0.13), slip2: (t) => notes(t, 'triangle', [780, 980], 0.05, 0.12, 0.15), slip3: (t) => notes(t, 'triangle', [980, 1240, 1560], 0.05, 0.16, 0.16),   // voetslip: blauw, oranje, paars
    uitbreken: (t) => { burst(t, 'bandpass', 1800, 400, 0.4, 0.3); tone(t, 'sine', 420, 140, 0.35, 0.14); },
    pad2: (t) => { tone(t, 'square', 660, 1980, 0.24, 0.11); },
    pad3: (t) => { tone(t, 'square', 830, 2500, 0.3, 0.12); burst(t, 'bandpass', 900, 5000, 0.4, 0.2, 1.2); },
    veer: (t) => { tone(t, 'sine', 160, 900, 0.32, 0.3); tone(t + 0.04, 'triangle', 320, 1500, 0.28, 0.14); },
    rail: (t) => { tone(t, 'sawtooth', 90, 420, 0.7, 0.12); burst(t, 'bandpass', 1800, 3600, 0.8, 0.14, 3); },
    railuit: (t) => { tone(t, 'triangle', 500, 1700, 0.3, 0.16); burst(t, 'highpass', 1200, 4000, 0.4, 0.16, 0.8); },
    vuur: (t) => { burst(t, 'lowpass', 300, 2600, 0.9, 0.5, 0.8); tone(t, 'sawtooth', 70, 260, 0.8, 0.18); },
    ijs: (t) => { notes(t, 'sine', [1568, 1976, 2349, 3136, 3951], 0.055, 0.5, 0.13); burst(t, 'highpass', 5200, 1800, 1.1, 0.24, 0.7); tone(t, 'sine', 880, 220, 0.9, 0.16); },
    bliksem: (t) => { burst(t, 'highpass', 900, 6000, 0.16, 0.5, 0.6); burst(t + 0.05, 'lowpass', 1800, 90, 0.9, 0.5, 0.7); tone(t, 'sawtooth', 1800, 60, 0.25, 0.16); },
    flits: (t) => { burst(t, 'highpass', 1400, 7000, 0.1, 0.34, 0.6); tone(t, 'sawtooth', 1500, 120, 0.2, 0.14); burst(t + 0.03, 'lowpass', 1200, 110, 0.4, 0.3, 0.7); },
    vleugels: (t) => { notes(t, 'triangle', [523, 659, 784, 1047, 1319, 1568], 0.06, 0.4, 0.13); burst(t, 'bandpass', 300, 1600, 1.0, 0.3, 0.8); },
    raket: (t) => { burst(t, 'lowpass', 200, 5200, 1.3, 0.55, 0.9); tone(t, 'sawtooth', 60, 520, 1.1, 0.2); burst(t, 'lowpass', 700, 60, 0.5, 0.5, 0.8); },
    bevries: (t) => notes(t, 'sine', [2637, 1976, 1318], 0.05, 0.25, 0.13), raakflits: (t) => { burst(t, 'highpass', 2000, 8000, 0.12, 0.3, 0.6); },
    // kicks en dieren (22 dec)
    // het dagelijkse rad (rad.js)
    radplof: (t) => { burst(t, 'lowpass', 900, 70, 0.4, 0.6, 0.8); tone(t, 'sine', 130, 42, 0.35, 0.4); }, radzwiep: (t) => { burst(t, 'bandpass', 420, 3400, 0.42, 0.3, 1.1, 0.03); tone(t, 'sine', 260, 760, 0.3, 0.07); }, radtrek: (t) => { for (let i = 0; i < 6; i++) burst(t + i * 0.06, 'bandpass', 700 + i * 90, 500, 0.03, 0.22, 4); tone(t, 'sawtooth', 70, 120, 0.4, 0.05); },
    radtik: (t) => { burst(t, 'bandpass', 2600, 1500, 0.028, 0.5, 2.2, 0.002); tone(t, 'triangle', 1180, 720, 0.035, 0.12, 0.002); }, radstempel: (t) => { tone(t, 'sine', 210, 48, 0.24, 0.5); burst(t, 'lowpass', 2600, 160, 0.16, 0.5, 0.8); notes(t + 0.03, 'square', [G5, C6], 0.06, 0.14, 0.09); },
    radwin: (t) => { notes(t, 'triangle', [C5, E5, G5, C6, E6], 0.07, 0.26, 0.15); burst(t, 'highpass', 5200, 7800, 0.7, 0.1, 0.6); }, radjackpot: (t) => { notes(t, 'square', [C5, E5, G5, C6, G5, C6, E6, G6], 0.085, 0.28, 0.1); notes(t + 0.02, 'triangle', [C5, E5, G5, C6, G5, C6, E6, 2093], 0.085, 0.4, 0.13); burst(t, 'highpass', 4200, 8200, 1.3, 0.14, 0.6); tone(t + 0.68, 'sawtooth', 130.8, 130.8, 0.9, 0.09); },
    radmunten: (t) => { for (let i = 0; i < 9; i++) tone(t + i * 0.055, 'triangle', 1900 + (i * 577) % 1400, 1700 + (i * 577) % 1400, 0.09, 0.1); }, munt: (t) => { tone(t, 'square', 1318.5, 1318.5, 0.05, 0.05); tone(t + 0.045, 'square', 1975.5, 1975.5, 0.16, 0.055); }, radscheur: (t) => { burst(t, 'highpass', 1500, 6200, 0.32, 0.42, 0.7); notes(t + 0.16, 'triangle', [E6, G6, 2093], 0.05, 0.2, 0.12); },
    radterug: (t) => { tone(t, 'triangle', 980, 150, 1.15, 0.2); burst(t, 'bandpass', 2400, 500, 1.1, 0.22, 0.9, 0.05); }, radrol: (t) => { burst(t, 'lowpass', 260, 620, 1.0, 0.5, 0.9, 0.08); for (let i = 0; i < 8; i++) burst(t + i * 0.12, 'bandpass', 900, 600, 0.03, 0.16, 3); },
    // de gouden pistes (goud.js): naar het goud en terug, alle munten, een hele berg
    goudaan: (t) => { notes(t, 'triangle', [G5, C6, E6, G6, 2093, 2637], 0.045, 0.3, 0.12); burst(t, 'highpass', 5000, 9000, 0.6, 0.09, 0.6); tone(t, 'sine', 196, 392, 0.3, 0.16); }, gouduit: (t) => { notes(t, 'triangle', [G6, E6, C6, G5], 0.045, 0.2, 0.1); },
    // Laatste Slee: de tellen voor de grijper (gewoon, of als jij de laatste bent), hij pakt een ander, hij pakt jou, je blijft als enige over
    klauwtik: (t) => { burst(t, 'bandpass', 3200, 2400, 0.025, 0.35, 3, 0.002); tone(t, 'triangle', 620, 560, 0.05, 0.1, 0.002); }, alarm: (t) => { tone(t, 'square', 740, 740, 0.13, 0.1); tone(t + 0.16, 'square', 554, 554, 0.2, 0.1); tone(t, 'sine', 95, 60, 0.18, 0.5); tone(t + 0.22, 'sine', 80, 52, 0.18, 0.36); }, gevaar: (t) => { notes(t, 'sawtooth', [370, 349, 330], 0.09, 0.16, 0.08); tone(t, 'sine', 90, 58, 0.3, 0.4); },
    greep: (t) => { tone(t, 'sawtooth', 240, 900, 0.26, 0.06); burst(t, 'bandpass', 900, 3800, 0.24, 0.22, 1.4); tone(t + 0.2, 'square', 1240, 1180, 0.05, 0.12, 0.002); burst(t + 0.2, 'highpass', 3000, 5200, 0.09, 0.34, 0.8, 0.002); tone(t + 0.3, 'sine', 700, 1900, 0.5, 0.08); },
    gegrepen: (t) => { burst(t, 'bandpass', 700, 2600, 0.12, 0.4, 1.2); tone(t + 0.1, 'square', 980, 920, 0.07, 0.16, 0.002); burst(t + 0.1, 'highpass', 2600, 5000, 0.12, 0.4, 0.8, 0.002); tone(t + 0.12, 'sine', 120, 44, 0.4, 0.5); notes(t + 0.42, 'triangle', [G5, 740, 698, E5], 0.17, 0.26, 0.13); tone(t + 1.1, 'triangle', 622, 311, 0.7, 0.13); },
    nipt: (t) => { notes(t, 'triangle', [C6, E6, G6], 0.05, 0.16, 0.14); burst(t, 'highpass', 2400, 6000, 0.24, 0.16, 0.7); }, finale: (t) => { notes(t, 'sawtooth', [196, 196, 262], 0.13, 0.22, 0.12); notes(t, 'square', [G5, G5, C6], 0.13, 0.24, 0.07); burst(t, 'lowpass', 240, 90, 0.3, 0.5, 0.7); }, laatst: (t) => { notes(t, 'square', [C5, E5, G5, C6], 0.09, 0.18, 0.1); notes(t + 0.4, 'square', [E6, C6, E6, G6], 0.1, 0.3, 0.1); notes(t, 'triangle', [262, 330, 392, 523], 0.09, 0.3, 0.14); burst(t + 0.4, 'highpass', 5000, 9000, 0.9, 0.12, 0.6); },
    // de expedities (exphud.js): een sneeuwman die uiteenspat, de bellen van het rendier, een klok, en iets dat breekt
    'dier:sneeuwman': (t) => { burst(t, 'lowpass', 1500, 260, 0.24, 0.55, 0.7); burst(t, 'highpass', 3600, 6200, 0.16, 0.2, 0.7); tone(t, 'sine', 190, 70, 0.16, 0.5); tone(t + 0.03, 'triangle', 700, 1250, 0.09, 0.12); },
    'dier:rinus': (t) => { for (let i = 0; i < 7; i++) { const f = [2349, 2637, 2093, 2794][i % 4]; tone(t + i * 0.07, 'sine', f, f, 0.16, 0.16); tone(t + i * 0.07, 'sine', f * 2.76, f * 2.76, 0.07, 0.05); burst(t + i * 0.07, 'highpass', 7000, 8000, 0.03, 0.1, 0.7); } syl(t + 0.12, 0.5, [210, 330, 170], ['i', 'h', 'e'], 0.4, 0.25); },
    xklok: (t) => { for (const [d, f] of [[0, 1760], [0.09, 2217]]) { tone(t + d, 'triangle', f, f, 0.3, 0.26); tone(t + d, 'sine', f * 2.4, f * 2.4, 0.12, 0.08); } burst(t, 'highpass', 6000, 6000, 0.03, 0.14, 1); },
    xhart: (t) => { burst(t, 'highpass', 5200, 2600, 0.3, 0.42, 0.8); notes(t, 'triangle', [2093, 1568, 1175, 784], 0.055, 0.16, 0.16); tone(t, 'sine', 160, 60, 0.24, 0.5); },
    xmis: (t) => { notes(t, 'sawtooth', [392, 370, 349], 0.2, 0.2, 0.12); tone(t + 0.6, 'sawtooth', 330, 262, 0.7, 0.13); tone(t + 0.6, 'triangle', 165, 131, 0.7, 0.2); },
    goudalles: (t) => { notes(t, 'square', [G5, C6, E6, G6], 0.07, 0.2, 0.08); notes(t + 0.02, 'triangle', [G6, 2093, 2637, 3136], 0.07, 0.34, 0.11); burst(t, 'highpass', 5200, 9000, 0.8, 0.1, 0.6); },
    duik: (t) => tone(t, 'sine', 700, 240, 0.25, 0.12), surf: (t) => { burst(t, 'bandpass', 500, 3600, 0.45, 0.32, 1.1); notes(t, 'triangle', [G5, C6, E6], 0.05, 0.16, 0.12); }, plof: (t) => burst(t, 'lowpass', 700, 90, 0.3, 0.42, 0.7),
    brug: (t) => notes(t, 'triangle', [E5, G5, C6], 0.06, 0.16, 0.12), wissel: (t) => { burst(t, 'bandpass', 3200, 1600, 0.08, 0.36, 3); tone(t + 0.05, 'square', 240, 480, 0.12, 0.1); }, kar: (t) => { burst(t, 'lowpass', 1800, 70, 0.5, 0.6, 0.8); notes(t, 'square', [330, 247, 185], 0.07, 0.16, 0.12); },
    stuiter: (t) => { tone(t, 'sine', 180, 420, 0.16, 0.3); tone(t + 0.05, 'square', 140, 90, 0.12, 0.1); }, nat: (t) => { burst(t, 'bandpass', 1400, 500, 0.4, 0.4, 0.8); burst(t + 0.08, 'highpass', 3000, 1600, 0.35, 0.18, 0.6); }, pluk: (t) => { for (const [d, f] of [[0, 900], [0.06, 1200], [0.12, 1600]]) { burst(t + d, 'highpass', 1800, 900, 0.05, 0.36, 0.7); tone(t + d, 'sine', f, f * 1.4, 0.1, 0.1); } },
    ko: (t) => { burst(t, 'lowpass', 1400, 60, 0.6, 0.6, 0.8); tone(t, 'sine', 120, 38, 0.5, 0.4); notes(t + 0.12, 'square', [C5, G5, C6], 0.07, 0.2, 0.12); },
    wraak: (t) => { burst(t, 'lowpass', 1600, 60, 0.7, 0.6, 0.8); notes(t + 0.08, 'sawtooth', [392, C5, E5, G5, C6], 0.06, 0.24, 0.1); },
    ko3: (t) => notes(t, 'square', [C5, E5, G5, C6, G5, C6, E6, G6], 0.06, 0.2, 0.12),
    rakel: (t) => { burst(t, 'bandpass', 900, 3800, 0.18, 0.24, 1.4); tone(t, 'triangle', 700, 1100, 0.12, 0.1); },
    rakel2: (t) => { burst(t, 'bandpass', 700, 5200, 0.26, 0.34, 1.4); notes(t, 'triangle', [880, 1320, 1760], 0.045, 0.14, 0.13); },
    railster: (t) => notes(t, 'triangle', [1318, 1976], 0.04, 0.14, 0.13), railtop: (t) => notes(t, 'triangle', [C5, E5, G5, C6, E6, G6], 0.05, 0.24, 0.14),
    kortOk: (t) => { notes(t, 'square', [G5, C6, E6], 0.05, 0.18, 0.1); burst(t, 'bandpass', 400, 4200, 0.4, 0.22, 1.2); },
    beuk: (t) => { burst(t, 'lowpass', 1800, 160, 0.25, 0.5, 0.8); tone(t, 'sine', 160, 60, 0.2, 0.3); }, dier: (t) => { burst(t, 'lowpass', 900, 200, 0.16, 0.34, 0.8); },
    'dier:ufo': (t) => { tone(t, 'square', 210, 90, 0.2, 0.18); burst(t, 'bandpass', 2300, 700, 0.18, 0.5, 2.4); for (let i = 0; i < 4; i++) tone(t + 0.12 + i * 0.09, 'sine', 980 - i * 150, 660 - i * 110, 0.1, 0.16); syl(t + 0.4, 0.85, [240, 310, 200], ['m', 'oe', 'oe'], 0.5); },
    'dier:koe': (t) => { syl(t, 1.05, [165, 178, 120], ['m', 'oe', 'oe'], 0.62); }, 'dier:stier': (t) => { syl(t, 0.7, [105, 128, 80], ['m', 'oe', 'o'], 0.75, 0.3); },
    'dier:schaap': (t) => { for (let i = 0; i < 5; i++) syl(t + i * 0.09, 0.085, [400 - i * 8, 372 - i * 8], ['e', 'e'], 0.36); },
    'dier:gans': (t) => { for (const d of [0, 0.2, 0.36]) syl(t + d, 0.13, [520, 400], ['a', 'o'], 0.42); }, 'dier:kip': (t) => { for (const [d, f] of [[0, 700], [0.12, 720], [0.24, 1050]]) syl(t + d, 0.09, [f, f * 0.8], ['o', 'a'], 0.36); },
    'dier:varken': (t) => { for (const d of [0, 0.19]) { syl(t + d, 0.15, [150, 118], ['o', 'e'], 0.42); burst(t + d, 'bandpass', 420, 300, 0.14, 0.22, 2.4); } },
    'dier:bus': (t) => notes(t, 'triangle', [1240, 930, 1480, 830], 0.05, 0.22, 0.14), 'dier:hooi': (t) => burst(t, 'bandpass', 2600, 700, 0.35, 0.36, 0.6), 'dier:baal': (t) => burst(t, 'bandpass', 2200, 500, 0.4, 0.4, 0.6), 'dier:mais': (t) => burst(t, 'highpass', 2600, 1500, 0.2, 0.26, 0.6),
    // Woestijn
    'dier:kameel': (t) => syl(t, 0.8, [150, 190, 130], ['e', 'o', 'e'], 0.6, 0.2), 'dier:cactus': (t) => { notes(t, 'square', [1500, 1900, 2300], 0.025, 0.05, 0.08); burst(t, 'bandpass', 1800, 700, 0.16, 0.3, 0.9); }, 'dier:tuimel': (t) => burst(t, 'highpass', 1800, 3600, 0.3, 0.26, 0.6),
    'dier:mumslee': (t) => { burst(t, 'bandpass', 1500, 5200, 0.34, 0.5, 1.6, 0.01); for (let i = 0; i < 7; i++) burst(t + i * 0.045, 'highpass', 3000 + i * 350, 5200, 0.025, 0.26, 1, 0.001); syl(t + 0.2, 0.62, [170, 330, 250, 120], ['oe', 'a', 'a', 'oe'], 0.52, 0.25); },
    'dier:aapei': (t) => { for (const d of [0, 0.09]) { tone(t + d, 'triangle', 760, 430, 0.07, 0.32, 0.001); burst(t + d, 'lowpass', 1500, 400, 0.05, 0.3, 1, 0.001); } for (const [d, f] of [[0.14, 700], [0.25, 860], [0.36, 980], [0.46, 760]]) syl(t + d, 0.1, [f, f * 1.3, f * 0.9], ['i', 'a'], 0.46, 0.3); },
    'dier:mummie': (t) => syl(t, 0.9, [130, 160, 95], ['oe', 'o', 'oe'], 0.55, 0.2), 'dier:schorp': (t) => { for (const d of [0, 0.07, 0.14]) burst(t + d, 'highpass', 3600, 2600, 0.03, 0.3, 1.5); }, 'dier:gier': (t) => { for (const d of [0, 0.2]) syl(t + d, 0.17, [620, 460], ['a', 'e'], 0.42, 0.35); },
    'dier:kokos': (t) => notes(t, 'sine', [420, 300], 0.07, 0.09, 0.34), 'dier:koets': (t) => { for (let i = 0; i < 7; i++) burst(t + i * 0.09, 'bandpass', 700, 400, 0.05, 0.34, 1.6); }, 'dier:kroko': (t) => { burst(t, 'bandpass', 700, 260, 0.1, 0.5, 1.2); burst(t + 0.13, 'bandpass', 900, 300, 0.12, 0.5, 1.2); },
    'dier:deur': (t) => { burst(t, 'lowpass', 500, 60, 0.6, 0.6, 0.8); }, 'dier:rots': (t) => { burst(t, 'lowpass', 900, 70, 0.4, 0.55, 0.8); }, 'dier:steen': (t) => { burst(t, 'lowpass', 300, 40, 1.0, 0.7, 0.9); },
    // Kermis
    'dier:botsauto': (t) => { tone(t, 'square', 200, 150, 0.14, 0.12); burst(t, 'lowpass', 1200, 200, 0.14, 0.34, 0.8); }, 'dier:clown': (t) => { tone(t, 'sawtooth', 320, 300, 0.14, 0.14); tone(t + 0.17, 'sawtooth', 250, 230, 0.2, 0.14); }, 'dier:spiegel': (t) => { burst(t, 'highpass', 4200, 2600, 0.35, 0.34, 0.7); notes(t, 'triangle', [2637, 3136, 2349, 3520], 0.04, 0.14, 0.1); },
    'dier:blik': (t) => notes(t, 'triangle', [1480, 1180, 1660, 990], 0.05, 0.18, 0.15), 'dier:stam': (t) => { tone(t, 'sine', 190, 110, 0.18, 0.4); burst(t, 'lowpass', 1100, 200, 0.2, 0.36, 0.8); }, 'dier:schip': (t) => { syl(t, 0.6, [120, 90], ['a', 'o'], 0.6, 0.4); burst(t, 'lowpass', 700, 70, 0.4, 0.5, 0.8); },
    // stap 4: skischool, speelgoed, wolken, poolzee, mijn, stad, vikings, Himalaya
    'dier:skier': (t) => { syl(t, 0.16, [560, 700], ['o', 'e'], 0.4); burst(t, 'bandpass', 1600, 700, 0.16, 0.2, 0.8); }, 'dier:pion': (t) => { tone(t, 'triangle', 420, 240, 0.09, 0.26); burst(t, 'bandpass', 1300, 600, 0.06, 0.2, 1.2); }, 'dier:stuitbal': (t) => { tone(t, 'sine', 180, 520, 0.2, 0.34); tone(t + 0.16, 'sine', 240, 620, 0.16, 0.2); },
    'dier:robot': (t) => notes(t, 'square', [880, 1175, 660, 1320], 0.07, 0.07, 0.08), 'dier:speeltrein': (t) => { for (const d of [0, 0.24]) notes(t + d, 'sawtooth', [466, 587, 698], 0, 0.2, 0.05); }, 'dier:blok': (t) => { tone(t, 'triangle', 330, 200, 0.1, 0.34); tone(t + 0.09, 'triangle', 250, 160, 0.1, 0.2); },
    'dier:donder': (t) => { burst(t, 'highpass', 5200, 1800, 0.14, 0.5, 0.7); burst(t + 0.05, 'lowpass', 700, 50, 1.1, 0.6, 0.7); }, 'dier:wolk': (t) => { tone(t, 'sine', 260, 720, 0.24, 0.24); burst(t, 'bandpass', 900, 2600, 0.3, 0.16, 0.7); }, 'dier:blazer': (t) => { burst(t, 'bandpass', 500, 3400, 0.7, 0.42, 0.7); }, 'dier:taxi': (t) => { for (const d of [0, 0.17]) notes(t + d, 'square', [440, 554], 0, 0.12, 0.06); burst(t, 'lowpass', 900, 200, 0.16, 0.36, 0.9); }, 'dier:schild': (t) => { notes(t, 'triangle', [740, 1110, 1480], 0.01, 0.4, 0.12); tone(t, 'sine', 200, 480, 0.2, 0.24); },
    'dier:pinguin': (t) => { for (const d of [0, 0.13]) syl(t + d, 0.11, [430, 360], ['a', 'a'], 0.44, 0.3); }, 'dier:zeehond': (t) => { for (const d of [0, 0.19, 0.36]) syl(t + d, 0.14, [330, 270], ['a', 'o'], 0.5, 0.35); }, 'dier:orka': (t) => { tone(t, 'sine', 500, 1500, 0.34, 0.16); tone(t + 0.3, 'sine', 1500, 700, 0.4, 0.13); burst(t, 'lowpass', 1500, 200, 0.6, 0.45, 0.7); },
    'dier:poot': (t) => { burst(t, 'lowpass', 260, 40, 0.6, 0.7, 0.9); syl(t + 0.05, 0.6, [160, 240, 150], ['a', 'oe', 'a'], 0.4, 0.4); }, 'dier:mammoet': (t) => syl(t, 0.9, [220, 420, 260], ['a', 'oe', 'a'], 0.5, 0.35), 'dier:pegel': (t) => notes(t, 'triangle', [2093, 2794, 1760], 0.03, 0.2, 0.13), 'dier:kist': (t) => { burst(t, 'bandpass', 900, 260, 0.16, 0.5, 1.0); burst(t + 0.08, 'bandpass', 1500, 500, 0.12, 0.3, 1.0); },
    'dier:vleer': (t) => { for (let i = 0; i < 5; i++) burst(t + i * 0.055, 'bandpass', 1400, 600, 0.04, 0.24, 1.4); tone(t, 'sine', 3200, 4200, 0.1, 0.04); }, 'dier:dynamiet': (t) => { burst(t, 'lowpass', 1600, 45, 1.0, 0.8, 0.7); tone(t, 'sine', 120, 38, 0.5, 0.4); }, 'dier:duif': (t) => { for (const d of [0, 0.2]) syl(t + d, 0.17, [300, 360, 280], ['oe', 'oe', 'oe'], 0.4, 0.15); burst(t, 'highpass', 1500, 2600, 0.25, 0.12, 0.8); },
    'dier:metro': (t) => { for (const d of [0, 0.14, 0.28]) notes(t + d, 'triangle', [1760, 2217], 0, 0.12, 0.1); burst(t, 'lowpass', 400, 80, 0.7, 0.5, 0.8); }, 'dier:bijl': (t) => { burst(t, 'bandpass', 700, 3600, 0.16, 0.34, 1.1); burst(t + 0.14, 'bandpass', 900, 300, 0.12, 0.3, 1.0); }, 'dier:ton': (t) => { tone(t, 'sine', 170, 95, 0.2, 0.46); burst(t, 'bandpass', 800, 260, 0.14, 0.34, 1.0); }, 'dier:yak': (t) => syl(t, 0.95, [120, 150, 92], ['m', 'oe', 'o'], 0.66, 0.3),
    plons: (t) => { burst(t, 'lowpass', 1800, 260, 0.5, 0.5, 0.7); tone(t, 'sine', 420, 150, 0.22, 0.2); tone(t + 0.2, 'sine', 300, 620, 0.12, 0.1); }, vlot: (t) => { tone(t, 'sine', 330, 495, 0.1, 0.16); burst(t, 'lowpass', 900, 200, 0.12, 0.26, 0.9); }, onder: (t) => { burst(t, 'bandpass', 500, 3400, 0.4, 0.34, 1.2); notes(t, 'triangle', [659, 988, 1318], 0.05, 0.16, 0.13); },
    // Dinojungle
    'dier:trex': (t) => { syl(t, 1.1, [95, 170, 120, 62], ['a', 'a', 'o', 'a'], 0.8, 0.5); burst(t, 'lowpass', 1500, 180, 1.1, 0.5, 0.8, 0.05); tone(t, 'sawtooth', 70, 42, 1.0, 0.16, 0.05); }, 'dier:tricera': (t) => { syl(t, 0.5, [130, 105, 84], ['m', 'o', 'm'], 0.6, 0.4); burst(t + 0.05, 'bandpass', 420, 200, 0.35, 0.34, 1.1); },
    'dier:baby': (t) => { for (const [d, f] of [[0, 1250], [0.11, 1480], [0.2, 1350]]) tone(t + d, 'triangle', f, f * 1.35, 0.08, 0.16); }, 'dier:raptor': (t) => { for (const d of [0, 0.17]) syl(t + d, 0.15, [780, 1150, 620], ['i', 'e', 'a'], 0.45, 0.4); }, 'dier:ptero': (t) => { syl(t, 0.5, [900, 1250, 700], ['a', 'a', 'e'], 0.45, 0.45); burst(t, 'bandpass', 700, 2200, 0.35, 0.2, 0.9); },
    'dier:papegaai': (t) => { for (const [d, f] of [[0, 620], [0.1, 760], [0.24, 980]]) syl(t + d, 0.1, [f, f * 1.2, f * 0.8], ['o', 'a', 'a'], 0.42, 0.2); }, 'dier:dpoot': (t) => { burst(t, 'lowpass', 240, 36, 0.7, 0.75, 0.9); tone(t, 'sine', 90, 34, 0.5, 0.4); }, 'dier:happer': (t) => { burst(t, 'bandpass', 800, 240, 0.12, 0.55, 1.2); syl(t + 0.08, 0.6, [110, 160, 70], ['a', 'o', 'a'], 0.7, 0.4); },
    'dier:boomval': (t) => { for (const [d, f] of [[0, 2200], [0.06, 1500], [0.1, 2600]]) burst(t + d, 'bandpass', f, f * 0.4, 0.09, 0.44, 1.3); burst(t + 0.2, 'lowpass', 420, 50, 0.6, 0.65, 0.8); }, 'dier:zuil': (t) => { tone(t, 'triangle', 210, 120, 0.14, 0.36); burst(t, 'lowpass', 900, 160, 0.18, 0.4, 0.9); }, 'dier:aap': (t) => { for (const [d, f, v] of [[0, 420, 'oe'], [0.13, 470, 'oe'], [0.27, 760, 'a'], [0.37, 820, 'a']]) syl(t + d, 0.11, [f, f * 1.25, f], [v, v], 0.48, 0.25); },
    'dier:totem': (t) => { tone(t, 'sine', 150, 300, 0.2, 0.32); burst(t, 'lowpass', 700, 120, 0.24, 0.46, 0.9); }, 'dier:totemarm': (t) => { burst(t, 'bandpass', 500, 2600, 0.16, 0.3, 1.1); tone(t + 0.1, 'triangle', 240, 130, 0.14, 0.34); }, 'dier:piranha': (t) => { for (const d of [0, 0.09, 0.18]) { burst(t + d, 'highpass', 3200, 1800, 0.035, 0.34, 1.4); tone(t + d, 'square', 520, 300, 0.04, 0.07); } },
    'dier:inslag': (t) => { burst(t, 'lowpass', 2200, 45, 0.9, 0.75, 0.7); tone(t, 'sine', 110, 34, 0.6, 0.42); burst(t + 0.1, 'highpass', 2400, 5200, 0.5, 0.14, 0.6); }, 'dier:bres': (t) => { burst(t, 'lowpass', 1300, 80, 0.5, 0.6, 0.8); for (let i = 0; i < 5; i++) burst(t + 0.08 + i * 0.07, 'bandpass', 700 + (i * 331) % 700, 260, 0.06, 0.3, 1.4); }, 'dier:dinoei': (t) => { burst(t, 'highpass', 2600, 1400, 0.07, 0.34, 0.9); for (const [d, f] of [[0.08, 1300], [0.2, 1560]]) tone(t + d, 'triangle', f, f * 1.4, 0.09, 0.16); },
    liaan: (t) => { burst(t, 'bandpass', 520, 1900, 0.42, 0.26, 1.0, 0.08); tone(t, 'sawtooth', 150, 210, 0.16, 0.05); }, tarzan: (t) => { syl(t, 0.34, [330, 440, 440], ['a', 'a', 'a'], 0.5, 0.2); for (let i = 0; i < 5; i++) syl(t + 0.34 + i * 0.1, 0.1, i % 2 ? [440, 440] : [660, 660], i % 2 ? ['o', 'o'] : ['i', 'i'], 0.45); syl(t + 0.84, 0.62, [440, 530, 300], ['a', 'a', 'oe'], 0.5); },
    goudliaan: (t) => notes(t, 'triangle', [C6, E6, G6, 2093], 0.045, 0.16, 0.13), los2: (t) => { notes(t, 'triangle', [G5, C6, G6], 0.05, 0.18, 0.14); burst(t, 'bandpass', 500, 3800, 0.4, 0.26, 1.2); }, los1: (t) => { notes(t, 'triangle', [E5, G5], 0.06, 0.14, 0.12); burst(t, 'bandpass', 500, 2600, 0.32, 0.2, 1.2); }, los0: (t) => burst(t, 'bandpass', 900, 500, 0.24, 0.2, 1.0),
    liatop: (t) => { notes(t, 'square', [C5, E5, G5, C6, E6, G6, 2093], 0.07, 0.3, 0.1); SHOTS.tarzan(t + 0.35); }, vang: (t) => { tone(t, 'sine', 420, 880, 0.09, 0.26); notes(t + 0.07, 'triangle', [E6, 2093], 0.05, 0.14, 0.13); }, kolk: (t) => { burst(t, 'bandpass', 500, 1700, 0.7, 0.4, 1.6, 0.05); for (let i = 0; i < 4; i++) tone(t + i * 0.12, 'sine', 520 - i * 70, 300 - i * 40, 0.13, 0.16); },
    stroom: (t) => { burst(t, 'bandpass', 900, 3200, 0.5, 0.36, 0.8, 0.04); tone(t, 'sine', 420, 840, 0.22, 0.12); }, bres: (t) => notes(t, 'triangle', [G5, C6, E6], 0.05, 0.2, 0.14), nek: (t) => { tone(t, 'sine', 380, 1150, 0.5, 0.16); burst(t, 'bandpass', 600, 2800, 0.5, 0.2, 1.0, 0.05); },
    // ---- van 60 naar 100 pistes, ronde 1: sport, kaas, regenboog, een schip, een worm, water, een flipperkast, savanne, botten en poorten
    'dier:curl': (t) => { tone(t, 'sine', 520, 480, 0.09, 0.42, 0.001); tone(t, 'triangle', 1040, 930, 0.05, 0.18, 0.001); burst(t, 'lowpass', 900, 300, 0.06, 0.3, 1.0, 0.001); }, 'dier:hockey': (t) => { burst(t, 'lowpass', 900, 120, 0.18, 0.55, 0.8); tone(t, 'triangle', 230, 120, 0.12, 0.3); burst(t + 0.05, 'bandpass', 2200, 1400, 0.04, 0.42, 2.0, 0.001); }, 'dier:schaatser': (t) => { for (let i = 0; i < 3; i++) burst(t + i * 0.09, 'highpass', 4200, 6800, 0.08, 0.24, 1.0, 0.01); },
    'dier:keeper': (t) => { burst(t, 'lowpass', 800, 140, 0.16, 0.5, 0.8); syl(t + 0.08, 0.42, [300, 370, 270], ['o', 'oe', 'oe'], 0.42, 0.3); }, goal: (t) => { for (const [f, v] of [[311, 0.12], [370, 0.1], [155.5, 0.09]]) tone(t, 'sawtooth', f, f, 0.95, v, 0.02); burst(t + 0.1, 'bandpass', 900, 1500, 1.2, 0.3, 0.6, 0.15); notes(t + 0.2, 'triangle', [G5, C6, E6, G6], 0.08, 0.3, 0.12); },
    'dier:kaas': (t) => { burst(t, 'lowpass', 240, 60, 1.2, 0.75, 0.8, 0.1); for (let i = 0; i < 6; i++) tone(t + i * 0.17, 'sine', 96, 58, 0.14, 0.42); syl(t + 0.12, 0.7, [98, 130, 82], ['o', 'oe', 'o'], 0.4, 0.3); }, 'dier:kaasdrager': (t) => { syl(t, 0.2, [430, 300], ['o', 'oe'], 0.46, 0.2); for (const d of [0.12, 0.22, 0.31]) tone(t + d, 'sine', 200, 92, 0.1, 0.34); }, 'dier:kaasje': (t) => { tone(t, 'sine', 220, 88, 0.14, 0.42); burst(t, 'lowpass', 700, 150, 0.14, 0.34, 0.9); },
    'dier:muis': (t) => { tone(t, 'sine', 2600, 3400, 0.07, 0.15); tone(t + 0.09, 'sine', 2900, 3700, 0.08, 0.15); }, 'dier:muizenval': (t) => { burst(t, 'highpass', 2800, 1200, 0.05, 0.6, 0.8, 0.001); tone(t, 'triangle', 900, 300, 0.06, 0.32, 0.001); tone(t + 0.05, 'sine', 1700, 1650, 0.3, 0.05); },
    'dier:valster': (t) => { notes(t, 'triangle', [E6, G6, 2093, 2637], 0.045, 0.24, 0.13); burst(t, 'highpass', 6000, 9000, 0.3, 0.08, 0.6); }, 'dier:eenhoorn': (t) => { syl(t, 0.5, [620, 830, 560], ['i', 'e', 'i'], 0.4, 0.35); notes(t + 0.1, 'sine', [2093, 2637, 3136], 0.06, 0.3, 0.08); }, 'dier:potgoud': (t) => { for (let i = 0; i < 8; i++) tone(t + i * 0.05, 'triangle', 1900 + (i * 577) % 1400, 1700 + (i * 577) % 1400, 0.1, 0.12); notes(t + 0.1, 'triangle', [C6, G6], 0.08, 0.24, 0.1); },
    blij: (t) => { for (let i = 0; i < 4; i++) syl(t + i * 0.09, 0.07, [760 + i * 60, 700 + i * 60], ['i', 'i'], 0.32, 0.2); }, 'dier:breker': (t) => { for (const [f, v] of [[87, 0.2], [110, 0.16], [55, 0.12]]) tone(t, 'sawtooth', f, f, 1.35, v, 0.08); burst(t + 0.55, 'bandpass', 1900, 400, 0.32, 0.42, 1.0); burst(t + 0.8, 'lowpass', 500, 80, 0.5, 0.5, 0.8); },
    'dier:boei': (t) => { for (const [d, f] of [[0, 880], [0.28, 660]]) { tone(t + d, 'sine', f, f, 0.55, 0.22, 0.002); tone(t + d, 'sine', f * 2.76, f * 2.76, 0.3, 0.08, 0.002); } }, 'dier:worm': (t) => { burst(t, 'lowpass', 170, 48, 1.3, 0.85, 0.9, 0.15); syl(t + 0.1, 1.0, [70, 112, 55], ['o', 'a', 'o'], 0.8, 0.5); burst(t + 0.2, 'bandpass', 900, 300, 0.8, 0.25, 0.8, 0.1); },
    'dier:wormpje': (t) => { syl(t, 0.3, [240, 430, 180], ['oe', 'a', 'oe'], 0.5, 0.3); burst(t, 'highpass', 2200, 1200, 0.22, 0.2, 0.7); }, 'dier:tand': (t) => { tone(t, 'triangle', 1500, 1480, 0.2, 0.22, 0.001); tone(t, 'sine', 2900, 2880, 0.12, 0.1, 0.001); syl(t + 0.05, 0.25, [360, 260], ['a', 'oe'], 0.4); },
    'dier:lek': (t) => burst(t, 'bandpass', 1800, 700, 0.5, 0.4, 0.7, 0.03), 'dier:badkuip': (t) => { tone(t, 'sine', 230, 182, 0.35, 0.42, 0.002); tone(t, 'triangle', 520, 500, 0.2, 0.16, 0.002); burst(t, 'lowpass', 1800, 300, 0.35, 0.34, 0.7); for (const d of [0.16, 0.3]) syl(t + d, 0.12, [520, 430], ['a', 'a'], 0.38, 0.3); },
    'dier:golf': (t) => { burst(t, 'lowpass', 300, 1000, 1.7, 0.75, 0.6, 0.5); burst(t + 0.2, 'highpass', 1800, 3600, 1.4, 0.2, 0.5, 0.4); for (const d of [0, 0.34]) { tone(t + d, 'square', 494, 494, 0.16, 0.08); tone(t + d + 0.16, 'square', 370, 370, 0.16, 0.08); } },
    bumper: (t) => { tone(t, 'square', 1320, 1320, 0.05, 0.07, 0.001); tone(t, 'triangle', 2640, 2640, 0.18, 0.17, 0.001); tone(t, 'sine', 180, 88, 0.08, 0.45, 0.001); }, flip: (t) => { burst(t, 'bandpass', 1200, 500, 0.05, 0.52, 1.4, 0.001); tone(t, 'sine', 150, 68, 0.09, 0.5, 0.001); notes(t + 0.04, 'square', [C6, E6, G6], 0.035, 0.08, 0.07); },
    kruis: (t) => { for (let i = 0; i < 10; i++) burst(t + i * 0.03 * (1 + i * 0.12), 'highpass', 3200, 2600, 0.012, 0.32, 2.0, 0.001); notes(t + 0.1, 'square', [G5, C6, E6], 0.05, 0.1, 0.06); }, 'dier:doelwit': (t) => { tone(t, 'square', 1760, 1760, 0.06, 0.08, 0.001); tone(t, 'triangle', 1760, 1760, 0.24, 0.17, 0.001); burst(t, 'bandpass', 2600, 1800, 0.03, 0.4, 2.0, 0.001); }, 'dier:kogel': (t) => { tone(t, 'sine', 1180, 1160, 0.3, 0.17, 0.001); tone(t, 'sine', 2790, 2760, 0.2, 0.08, 0.001); burst(t, 'lowpass', 700, 160, 0.12, 0.46, 0.8); },
    'dier:zebra': (t) => syl(t, 0.5, [700, 910, 520], ['i', 'i', 'a'], 0.42, 0.4), 'dier:giraf': (t) => syl(t, 0.5, [120, 150, 108], ['m', 'oe', 'm'], 0.42), 'dier:neushoorn': (t) => { syl(t, 0.7, [90, 122, 70], ['o', 'a', 'm'], 0.7, 0.6); burst(t, 'lowpass', 260, 50, 0.5, 0.6, 0.9); }, 'dier:leeuw': (t) => { syl(t, 1.0, [110, 165, 130, 80], ['a', 'o', 'a', 'o'], 0.8, 0.55); burst(t, 'lowpass', 900, 160, 0.9, 0.35, 0.8, 0.06); },
    'dier:struisvogel': (t) => { for (const d of [0, 0.1, 0.2]) syl(t + d, 0.08, [300, 260], ['o', 'o'], 0.42, 0.2); }, 'dier:flamingo': (t) => { for (const d of [0, 0.14]) syl(t + d, 0.12, [620, 480], ['a', 'o'], 0.36, 0.35); for (let i = 0; i < 4; i++) burst(t + 0.05 + i * 0.05, 'bandpass', 1300, 600, 0.04, 0.2, 1.4); }, 'dier:termiet': (t) => burst(t, 'lowpass', 700, 160, 0.2, 0.42, 0.8),
    'dier:olifant': (t) => { syl(t, 0.85, [420, 770, 900, 520], ['a', 'a', 'i', 'a'], 0.55, 0.5); tone(t, 'sawtooth', 420, 780, 0.6, 0.08, 0.04); }, 'dier:kudde': (t) => { SHOTS['dier:olifant'](t); for (let i = 0; i < 12; i++) burst(t + i * 0.09, 'lowpass', 240, 60, 0.1, 0.55, 0.9); },
    'dier:bot': (t) => { notes(t, 'triangle', [880, 1175, 1480], 0.04, 0.09, 0.2); burst(t, 'bandpass', 1800, 900, 0.03, 0.4, 1.6, 0.001); }, 'dier:schedel': (t) => { tone(t, 'sine', 330, 250, 0.18, 0.42, 0.002); tone(t + 0.1, 'triangle', 440, 330, 0.12, 0.25, 0.002); }, 'dier:raptorbot': (t) => { for (let i = 0; i < 7; i++) { const f = [988, 1318, 784, 1175][i % 4]; tone(t + i * 0.045, 'triangle', f, f, 0.05, 0.2, 0.001); } },
    'dier:fossiel': (t) => { burst(t, 'bandpass', 1900, 600, 0.1, 0.5, 1.2, 0.001); tone(t, 'triangle', 700, 420, 0.08, 0.22, 0.001); }, 'dier:botrex': (t) => { SHOTS['dier:trex'](t); for (let i = 0; i < 12; i++) { const f = [988, 1318, 784, 1175][i % 4]; tone(t + 0.1 + i * 0.06, 'triangle', f, f, 0.05, 0.16, 0.001); } },
    portaal: (t) => { burst(t, 'bandpass', 300, 5200, 0.7, 0.45, 1.1, 0.12); tone(t, 'sine', 110, 880, 0.5, 0.28, 0.04); notes(t + 0.28, 'triangle', [C6, E6, G6, 2093, 2637], 0.045, 0.3, 0.1); tone(t + 0.3, 'sine', 62, 40, 0.5, 0.5, 0.01); },
    // ---- van 60 naar 100 pistes, ronde 2: vuurwerk, husky's, bijen, ridders en een stoomtrein
    pijl: (t) => { burst(t, 'bandpass', 900, 4200, 1.3, 0.55, 0.9, 0.08); burst(t, 'lowpass', 420, 70, 1.1, 0.6, 0.8, 0.02); tone(t + 0.15, 'sine', 620, 2300, 1.1, 0.1, 0.1); }, pijlboem: (t) => { burst(t, 'lowpass', 1500, 40, 1.2, 0.9, 0.7, 0.002); tone(t, 'sine', 120, 34, 0.8, 0.5, 0.002); for (let i = 0; i < 26; i++) burst(t + 0.25 + i * 0.043 * (1 + (i % 3) * 0.3), 'highpass', 3800 + (i * 977) % 2600, 6000, 0.03, 0.2, 1.6, 0.001); },
    'dier:vuurfontein': (t) => { burst(t, 'highpass', 5200, 2600, 0.7, 0.36, 0.7, 0.01); for (let i = 0; i < 9; i++) burst(t + 0.04 + i * 0.055, 'highpass', 5200, 7000, 0.018, 0.26, 1.8, 0.001); }, 'dier:zonwiel': (t) => { for (let i = 0; i < 5; i++) burst(t + i * 0.1, 'bandpass', 1500, 3800, 0.1, 0.34, 1.2, 0.03); burst(t, 'highpass', 5000, 6500, 0.5, 0.14, 0.8); }, 'dier:vonkarm': (t) => SHOTS['dier:zonwiel'](t), 'dier:grondbloem': (t) => { burst(t, 'highpass', 4200, 6800, 0.6, 0.26, 1.2, 0.02); tone(t, 'sawtooth', 300, 620, 0.5, 0.06, 0.05); },
    'dier:gil': (t) => { tone(t, 'sine', 1500, 3300, 0.7, 0.2, 0.03); tone(t, 'triangle', 1530, 3340, 0.7, 0.08, 0.03); burst(t + 0.72, 'lowpass', 1800, 120, 0.2, 0.5, 0.8, 0.001); }, 'dier:vonkbal': (t) => { notes(t, 'triangle', [C6, G6, 2093, 2637], 0.04, 0.18, 0.12); for (let i = 0; i < 7; i++) burst(t + 0.03 + i * 0.035, 'highpass', 5600, 7600, 0.018, 0.2, 1.8, 0.001); },
    'dier:kurk': (t) => { tone(t, 'sine', 260, 980, 0.05, 0.6, 0.001); burst(t, 'bandpass', 1300, 500, 0.05, 0.55, 1.3, 0.001); burst(t + 0.08, 'highpass', 4600, 6800, 0.6, 0.2, 0.7, 0.03); },
    span: (t) => { for (const [d, f] of [[0, 330], [0.17, 420], [0.36, 300], [0.5, 460]]) syl(t + d, 0.11, [f, f * 1.25, f * 0.7], ['a', 'a', 'o'], 0.46, 0.35); burst(t + 0.1, 'bandpass', 500, 2600, 0.6, 0.26, 1, 0.08); }, spanUit: (t) => { for (const [d, f] of [[0, 520], [0.16, 640]]) syl(t + d, 0.1, [f, f * 1.2, f * 0.8], ['a', 'a', 'o'], 0.42, 0.3); notes(t + 0.2, 'triangle', [G5, C6, E6], 0.06, 0.2, 0.12); },
    ruk: (t) => { for (const d of [0, 0.12, 0.24]) syl(t + d, 0.09, [400, 520, 300], ['a', 'a', 'o'], 0.5, 0.4); burst(t, 'bandpass', 700, 2200, 0.3, 0.3, 1.2, 0.02); }, 'dier:hondenslee': (t) => { for (const [d, f] of [[0, 300], [0.16, 380]]) syl(t + d, 0.12, [f, f * 1.2, f * 0.7], ['a', 'a', 'o'], 0.5, 0.4); }, 'dier:worst': (t) => { for (const d of [0, 0.09, 0.18]) burst(t + d, 'bandpass', 900, 500, 0.05, 0.4, 1.4, 0.004); tone(t + 0.24, 'triangle', 620, 940, 0.12, 0.2); },
    'dier:eland': (t) => syl(t, 0.9, [150, 210, 120], ['oe', 'a', 'oe'], 0.62, 0.35), 'dier:ijsvisser': (t) => { syl(t, 0.14, [300, 380], ['e', 'i'], 0.5); syl(t + 0.18, 0.2, [330, 230], ['o', 'o'], 0.46, 0.2); }, 'dier:wak': (t) => { burst(t, 'bandpass', 1100, 400, 0.4, 0.45, 0.8, 0.004); for (const d of [0.12, 0.22, 0.3]) tone(t + d, 'sine', 380, 700, 0.07, 0.16); },
    'dier:bij': (t) => { tone(t, 'sawtooth', 210, 255, 0.5, 0.16, 0.04); tone(t, 'sawtooth', 218, 246, 0.5, 0.12, 0.04); }, 'dier:rups': (t) => { for (let i = 0; i < 5; i++) tone(t + i * 0.08, 'sine', 260 + i * 40, 170 + i * 30, 0.07, 0.34); }, 'dier:lieveheer': (t) => { tone(t, 'sine', 240, 620, 0.16, 0.4, 0.002); tone(t, 'triangle', 480, 1240, 0.12, 0.12, 0.002); }, 'dier:mier': (t) => { for (let i = 0; i < 6; i++) burst(t + i * 0.035, 'highpass', 2800, 4200, 0.015, 0.3, 2, 0.001); },
    'dier:dauw': (t) => { tone(t, 'sine', 700, 1500, 0.09, 0.32, 0.002); tone(t + 0.1, 'sine', 980, 2050, 0.1, 0.24, 0.002); }, 'dier:beer': (t) => { syl(t, 0.95, [84, 128, 96, 60], ['o', 'a', 'o', 'a'], 0.8, 0.55); burst(t, 'lowpass', 900, 160, 0.9, 0.4, 0.8, 0.05); }, 'dier:bloem': (t) => { tone(t, 'sine', 230, 760, 0.22, 0.42, 0.002); burst(t, 'bandpass', 800, 2400, 0.28, 0.16, 0.8); }, 'dier:pluis': (t) => { burst(t, 'bandpass', 700, 3200, 0.8, 0.24, 0.9, 0.12); tone(t, 'sine', 520, 1040, 0.6, 0.12, 0.1); },
    katapult: (t) => { for (let i = 0; i < 6; i++) burst(t + i * 0.03, 'bandpass', 620, 420, 0.03, 0.34, 2, 0.001); tone(t + 0.18, 'sine', 170, 60, 0.28, 0.6, 0.002); burst(t + 0.18, 'lowpass', 1200, 160, 0.3, 0.6, 0.8, 0.002); burst(t + 0.24, 'bandpass', 500, 3600, 0.7, 0.36, 0.9, 0.05); }, 'dier:ridder': (t) => { for (const f of [1180, 1640, 2210]) tone(t, 'triangle', f, f * 0.98, 0.4, 0.12, 0.001); burst(t, 'bandpass', 2600, 1400, 0.09, 0.5, 1.4, 0.001); syl(t + 0.08, 0.5, [620, 820, 480], ['i', 'e', 'i'], 0.32, 0.4); },
    'dier:kwintijn': (t) => { tone(t, 'triangle', 300, 160, 0.14, 0.4, 0.001); burst(t, 'bandpass', 600, 3000, 0.4, 0.26, 1.1, 0.06); }, 'dier:wacht': (t) => { for (const f of [980, 1420]) tone(t, 'triangle', f, f * 0.97, 0.24, 0.14, 0.001); syl(t + 0.04, 0.24, [210, 260, 170], ['a', 'a', 'o'], 0.5, 0.2); }, 'dier:valhek': (t) => { for (let i = 0; i < 5; i++) burst(t + i * 0.05, 'bandpass', 1500, 900, 0.04, 0.4, 2.2, 0.001); for (const f of [392, 587, 846]) tone(t + 0.24, 'triangle', f, f * 0.97, 0.7, 0.17, 0.001); },
    'dier:harnas': (t) => { for (let i = 0; i < 9; i++) { const f = 760 + (i * 433) % 1400; tone(t + i * 0.05, 'triangle', f, f * 0.95, 0.14, 0.14, 0.001); burst(t + i * 0.05, 'bandpass', 2400, 1600, 0.03, 0.26, 1.6, 0.001); } }, 'dier:bizon': (t) => { burst(t, 'bandpass', 420, 240, 0.3, 0.6, 1.2, 0.02); syl(t + 0.1, 0.7, [82, 110, 64], ['m', 'oe', 'o'], 0.75, 0.5); }, 'dier:bandiet': (t) => { for (const d of [0, 0.16]) { burst(t + d, 'highpass', 2600, 900, 0.09, 0.55, 0.8, 0.001); tone(t + d, 'sine', 210, 70, 0.09, 0.36, 0.001); } },
    'dier:buit': (t) => { for (let i = 0; i < 9; i++) tone(t + i * 0.04, 'triangle', 1700 + (i * 613) % 1500, 1500 + (i * 613) % 1500, 0.09, 0.13, 0.001); burst(t, 'lowpass', 700, 200, 0.12, 0.4, 0.9); }, 'dier:drasine': (t) => { for (let i = 0; i < 4; i++) { tone(t + i * 0.13, 'triangle', i % 2 ? 1240 : 1560, i % 2 ? 1180 : 1500, 0.1, 0.12); burst(t + i * 0.13, 'bandpass', 700, 500, 0.05, 0.3, 1.6, 0.001); } },
    'dier:zwerm': (t) => { for (let i = 0; i < 6; i++) { const f = 190 + (i * 37) % 80; tone(t + i * 0.02, 'sawtooth', f, f * 1.3, 1.3, 0.07, 0.2); } burst(t, 'bandpass', 900, 1800, 1.2, 0.12, 1.4, 0.2); }, 'dier:ridderz': (t) => { for (let i = 0; i < 8; i++) burst(t + i * 0.11 + (i % 2) * 0.03, 'lowpass', 380, 90, 0.07, 0.6, 1, 0.002); syl(t + 0.1, 0.7, [560, 780, 420], ['i', 'e', 'i'], 0.36, 0.5); tone(t, 'sawtooth', 73, 73, 0.9, 0.1, 0.1); },
    'dier:trein': (t) => { for (const f of [311, 392, 466, 587]) { tone(t, 'sawtooth', f, f * 0.985, 0.42, 0.06, 0.03); tone(t + 0.52, 'sawtooth', f, f * 0.97, 0.8, 0.07, 0.03); } burst(t, 'highpass', 2400, 1800, 1.2, 0.12, 0.7, 0.04); for (let i = 0; i < 4; i++) burst(t + 0.1 + i * 0.3, 'lowpass', 500, 120, 0.16, 0.5, 0.9, 0.01); },
    // ---- ronde 2, tweede helft: een walvis, een arend, Loch Ness, het kikkermoeras en de robotfabriek
    arend: (t) => { for (const [d, f, L] of [[0, 2350, 0.5], [0.44, 2080, 0.38]]) { tone(t + d, 'sawtooth', f, f * 0.62, L, 0.11, 0.03); tone(t + d, 'triangle', f * 1.01, f * 0.6, L, 0.16, 0.03); } for (const d of [0.1, 0.5]) burst(t + d, 'lowpass', 620, 160, 0.26, 0.6, 0.8, 0.06); }, arendring: (t) => { notes(t, 'triangle', [E6, G6, 2093], 0.045, 0.24, 0.13); burst(t, 'bandpass', 900, 3600, 0.24, 0.22, 1, 0.02); }, arendLos: (t) => { tone(t, 'triangle', 2300, 1500, 0.3, 0.16, 0.02); for (const d of [0, 0.2]) burst(t + d, 'lowpass', 700, 180, 0.18, 0.6, 0.8, 0.03); burst(t + 0.2, 'bandpass', 1800, 420, 0.4, 0.26, 1, 0.04); },
    spuit: (t) => { burst(t, 'lowpass', 260, 5200, 0.55, 0.8, 0.8, 0.03); burst(t + 0.3, 'highpass', 2600, 5200, 1.1, 0.42, 0.7, 0.08); tone(t, 'sine', 70, 230, 0.6, 0.5, 0.02); for (let i = 0; i < 7; i++) tone(t + 0.1 + i * 0.09, 'sine', 380 + (i * 211) % 420, 820 + (i * 211) % 420, 0.07, 0.14); }, bandMee: (t) => { tone(t, 'sawtooth', 92, 230, 0.42, 0.16, 0.03); for (let i = 0; i < 7; i++) burst(t + i * 0.055, 'bandpass', 1500 + i * 160, 900, 0.022, 0.3, 2, 0.001); },
    'dier:goudvis': (t) => { for (const d of [0, 0.09]) tone(t + d, 'sine', 420, 1050, 0.07, 0.34, 0.002); burst(t, 'bandpass', 1500, 600, 0.12, 0.26, 0.9, 0.002); }, 'dier:kwal': (t) => { tone(t, 'sine', 170, 480, 0.13, 0.5, 0.002); tone(t + 0.12, 'sine', 420, 210, 0.2, 0.34, 0.002); burst(t, 'lowpass', 900, 260, 0.14, 0.3, 1); }, 'dier:krab': (t) => { for (const d of [0, 0.07, 0.2, 0.27]) burst(t + d, 'bandpass', 2500, 1700, 0.022, 0.6, 2.4, 0.001); },
    'dier:meeuw': (t) => { for (const [d, f, L] of [[0, 1150, 0.22], [0.26, 1240, 0.17], [0.46, 1080, 0.24]]) syl(t + d, L, [f, f * 1.3, f * 0.8], ['i', 'a', 'a'], 0.36, 0.35); }, 'dier:walkind': (t) => { tone(t, 'sine', 480, 1350, 0.28, 0.24, 0.05); tone(t + 0.27, 'sine', 1300, 520, 0.4, 0.22, 0.04); burst(t + 0.1, 'lowpass', 1600, 200, 0.4, 0.44, 0.8, 0.01); }, 'dier:vin': (t) => { burst(t, 'lowpass', 1700, 50, 0.5, 1, 0.8, 0.002); tone(t, 'sine', 120, 38, 0.42, 0.6, 0.002); burst(t + 0.05, 'highpass', 1800, 4600, 0.9, 0.36, 0.7, 0.03); },
    'dier:geit': (t) => { for (let i = 0; i < 6; i++) syl(t + i * 0.075, 0.085, [430, 470, 420], ['e', 'e', 'e'], 0.46, 0.25); }, 'dier:marmot': (t) => { for (const d of [0, 0.2]) { tone(t + d, 'sine', 2700, 2950, 0.13, 0.26, 0.004); tone(t + d, 'triangle', 2700, 2950, 0.13, 0.08, 0.004); } }, 'dier:steenslag': (t) => { for (let i = 0; i < 7; i++) burst(t + i * 0.055 + (i % 3) * 0.02, 'lowpass', 900 - i * 60, 140, 0.09, 0.62, 1, 0.001); tone(t, 'sine', 110, 42, 0.3, 0.42, 0.002); },
    'dier:arendsei': (t) => { burst(t, 'bandpass', 1700, 800, 0.05, 0.6, 1.8, 0.001); burst(t + 0.07, 'highpass', 3000, 2000, 0.05, 0.3, 1.4, 0.001); notes(t + 0.1, 'triangle', [G5, C6, E6], 0.05, 0.2, 0.12); }, 'dier:kuiken': (t) => { for (const d of [0, 0.13, 0.25]) { tone(t + d, 'sine', 2100, 3100, 0.05, 0.3, 0.004); tone(t + d + 0.05, 'sine', 3000, 2300, 0.05, 0.22, 0.002); } },
    'dier:hooglander': (t) => { syl(t, 0.95, [112, 158, 96], ['m', 'oe', 'oe'], 0.8, 0.35); burst(t, 'bandpass', 420, 260, 0.2, 0.3, 1.2, 0.02); }, 'dier:haggis': (t) => { for (const [d, f] of [[0, 260], [0.12, 330], [0.23, 250]]) syl(t + d, 0.1, [f, f * 1.4, f * 0.8], ['o', 'a', 'oe'], 0.5, 0.3); tone(t, 'sine', 180, 520, 0.1, 0.3, 0.002); }, 'dier:doedel': (t) => { for (const f of [146.8, 220, 293.7]) tone(t, 'sawtooth', f, f, 0.95, 0.05, 0.06); [587, 659, 740, 587, 880].forEach((f, i) => { tone(t + 0.08 + i * 0.16, 'sawtooth', f, f, 0.15, 0.08, 0.008); tone(t + 0.08 + i * 0.16, 'square', f * 1.003, f, 0.15, 0.035, 0.008); }); },
    'dier:paal': (t) => { burst(t, 'bandpass', 420, 1400, 0.22, 0.4, 1, 0.05); tone(t + 0.2, 'triangle', 230, 96, 0.2, 0.62, 0.001); burst(t + 0.2, 'lowpass', 900, 120, 0.16, 0.7, 0.9, 0.001); }, 'dier:bootje': (t) => { for (const f of [196, 247]) tone(t, 'sawtooth', f, f * 0.99, 0.55, 0.1, 0.03); burst(t + 0.05, 'lowpass', 900, 260, 0.4, 0.36, 0.8, 0.03); }, 'dier:nessie': (t) => { syl(t, 1.3, [150, 330, 230, 96], ['oe', 'a', 'o', 'oe'], 0.8, 0.45); tone(t, 'sine', 62, 44, 1.2, 0.5, 0.1); burst(t + 0.2, 'lowpass', 1300, 200, 1, 0.42, 0.7, 0.15); },
    'dier:kikker': (t) => { for (const [d, f] of [[0, 150], [0.2, 128]]) { for (let i = 0; i < 6; i++) syl(t + d + i * 0.022, 0.026, [f, f * 1.5], ['o', 'a'], 0.62, 0.3); } tone(t, 'sine', 210, 640, 0.16, 0.42, 0.002); }, 'dier:kikkertje': (t) => { for (const d of [0, 0.14]) for (let i = 0; i < 4; i++) syl(t + d + i * 0.018, 0.022, [340, 470], ['i', 'a'], 0.5, 0.25); }, 'dier:libel': (t) => { for (const f of [148, 157]) tone(t, 'sawtooth', f, f * 1.35, 0.36, 0.13, 0.03); burst(t, 'bandpass', 2600, 3800, 0.3, 0.12, 1.6, 0.04); },
    'dier:vuurvlieg': (t) => notes(t, 'triangle', [G6, 2093, 2637, 3136], 0.045, 0.24, 0.1), 'dier:vleesplant': (t) => { burst(t, 'bandpass', 700, 300, 0.12, 0.5, 1.2, 0.03); burst(t + 0.13, 'lowpass', 1800, 300, 0.06, 0.8, 1, 0.001); tone(t + 0.13, 'sine', 260, 90, 0.1, 0.5, 0.001); syl(t + 0.24, 0.2, [150, 110], ['m', 'oe'], 0.5, 0.3); }, 'dier:schildpad': (t) => { tone(t, 'triangle', 420, 180, 0.09, 0.6, 0.001); burst(t, 'bandpass', 1200, 700, 0.03, 0.5, 1.8, 0.001); tone(t + 0.09, 'sine', 190, 460, 0.14, 0.34, 0.002); },
    'dier:krokodil': (t) => { syl(t, 0.8, [74, 96, 66], ['o', 'a', 'o'], 0.8, 0.6); burst(t, 'lowpass', 700, 140, 0.8, 0.5, 0.9, 0.05); for (const d of [0.82, 1.02]) { burst(t + d, 'bandpass', 1500, 500, 0.05, 0.8, 1.2, 0.001); tone(t + d, 'triangle', 240, 110, 0.06, 0.4, 0.001); } }, 'dier:robotje': (t) => { [880, 1320, 990, 1760].forEach((f, i) => tone(t + i * 0.07, 'square', f, f * (i % 2 ? 1.12 : 0.92), 0.055, 0.12, 0.002)); }, 'dier:robotarm': (t) => { tone(t, 'sawtooth', 180, 420, 0.2, 0.15, 0.02); tone(t + 0.2, 'sawtooth', 420, 260, 0.16, 0.13, 0.01); burst(t + 0.34, 'bandpass', 2200, 1200, 0.04, 0.5, 1.8, 0.001); },
    'dier:pers': (t) => { burst(t, 'highpass', 4200, 2400, 0.22, 0.34, 0.7, 0.02); burst(t + 0.2, 'lowpass', 1500, 50, 0.32, 1, 0.8, 0.001); for (const f of [186, 294, 411]) tone(t + 0.2, 'triangle', f, f * 0.96, 0.5, 0.2, 0.001); }, 'dier:magneet': (t) => { for (let i = 0; i < 5; i++) tone(t + i * 0.09, 'sawtooth', i % 2 ? 96 : 122, i % 2 ? 122 : 96, 0.1, 0.17, 0.01); tone(t, 'sine', 420, 880, 0.45, 0.16, 0.04); burst(t + 0.44, 'bandpass', 2400, 1300, 0.05, 0.5, 1.8, 0.001); },
    'dier:karton': (t) => { burst(t, 'lowpass', 1300, 300, 0.09, 0.8, 1, 0.001); tone(t, 'sine', 190, 90, 0.09, 0.4, 0.001); for (const d of [0.08, 0.14]) burst(t + d, 'bandpass', 2300, 1500, 0.05, 0.3, 1, 0.004); }, 'dier:dozen': (t) => { for (let i = 0; i < 11; i++) { burst(t + i * 0.085 + (i % 3) * 0.02, 'lowpass', 1200 - i * 50, 240, 0.09, 0.66, 1, 0.001); tone(t + i * 0.085, 'sine', 170 - i * 5, 80, 0.08, 0.26, 0.001); } },
    // ---- ronde 3, eerste helft: Sneeuwkasteel, Paardenren, Reuzenkeuken, IJspaleis en Bazaar (terugval zolang de opnames niet geladen zijn)
    poort: (t) => { burst(t, 'lowpass', 1600, 60, 0.4, 1, 0.8, 0.001); tone(t, 'triangle', 190, 60, 0.3, 0.6, 0.001); for (let i = 0; i < 6; i++) burst(t + 0.05 + i * 0.045, 'bandpass', 900 + (i * 331) % 900, 500, 0.05, 0.4, 1.4, 0.001); }, poortbonk: (t) => { tone(t, 'triangle', 210, 92, 0.22, 0.8, 0.001); burst(t, 'lowpass', 900, 160, 0.12, 0.7, 1, 0.001); tone(t + 0.3, 'sawtooth', 150, 210, 0.3, 0.05, 0.05); },
    poortraam: (t) => { for (let i = 0; i < 12; i++) { const f = 2100 + (i * 677) % 2600; tone(t + i * 0.035, 'triangle', f, f * 0.96, 0.18, 0.1, 0.001); burst(t + i * 0.035, 'highpass', 5200, 3200, 0.04, 0.24, 1, 0.001); } burst(t, 'highpass', 2600, 1400, 0.16, 0.6, 0.8, 0.001); }, poorttaart: (t) => { burst(t, 'lowpass', 1400, 200, 0.34, 0.8, 1, 0.004); tone(t, 'sine', 240, 80, 0.26, 0.5, 0.002); for (let i = 0; i < 4; i++) tone(t + 0.1 + i * 0.07, 'sine', 260 + i * 70, 420 + i * 70, 0.06, 0.2); },
    hegsprong: (t) => { tone(t, 'triangle', 240, 560, 0.14, 0.4, 0.002); burst(t, 'bandpass', 700, 2400, 0.26, 0.26, 1, 0.03); }, heg: (t) => { notes(t, 'triangle', [E6, 1760], 0.05, 0.2, 0.13); burst(t, 'bandpass', 2600, 4200, 0.12, 0.2, 1, 0.02); }, foutloos: (t) => { notes(t, 'triangle', [C6, E6, G6, 2093, G6, 2093], 0.09, 0.34, 0.14); for (let i = 0; i < 16; i++) burst(t + 0.1 + i * 0.05, 'bandpass', 1400 + (i * 331) % 900, 1100, 0.03, 0.26, 1.2, 0.001); },
    hegmis: (t) => { for (let i = 0; i < 8; i++) burst(t + i * 0.045, 'highpass', 3000 + (i * 411) % 2000, 2200, 0.05, 0.4, 0.9, 0.002); burst(t, 'lowpass', 900, 200, 0.16, 0.5, 1, 0.001); }, zeil: (t) => { tone(t, 'sine', 150, 420, 0.18, 0.5, 0.002); burst(t, 'bandpass', 900, 500, 0.08, 0.4, 1, 0.001); }, zeilrij: (t) => { notes(t, 'triangle', [1319, 1397, 1661, 1760, 2093], 0.07, 0.3, 0.14); for (const d of [0, 0.2, 0.36]) burst(t + d, 'highpass', 6400, 5200, 0.12, 0.2, 1.4, 0.001); },
    tapijt: (t) => { burst(t, 'bandpass', 400, 1500, 0.6, 0.36, 0.9, 0.08); notes(t + 0.1, 'triangle', [1047, 1109, 1319, 1397], 0.07, 0.22, 0.07); }, rooster: (t) => { burst(t, 'bandpass', 1500, 700, 0.05, 0.8, 1.4, 0.001); tone(t, 'triangle', 180, 620, 0.2, 0.5, 0.001); tone(t + 0.12, 'triangle', 2093, 2090, 0.8, 0.22, 0.001); tone(t + 0.12, 'sine', 4186, 4180, 0.5, 0.08, 0.001); }, doek: (t) => { burst(t, 'lowpass', 700, 180, 0.3, 0.8, 0.9, 0.01); burst(t + 0.05, 'bandpass', 1400, 700, 0.2, 0.2, 0.9, 0.02); },
    'dier:soldaat': (t) => { burst(t, 'lowpass', 1500, 300, 0.2, 0.7, 0.9, 0.002); for (const f of [880, 1310]) tone(t + 0.06, 'triangle', f, f * 0.95, 0.22, 0.13, 0.001); }, 'dier:worp': (t) => { burst(t, 'lowpass', 2200, 400, 0.13, 0.9, 1, 0.001); burst(t + 0.05, 'highpass', 2600, 1800, 0.12, 0.26, 0.9, 0.004); }, 'dier:rolbal': (t) => { burst(t, 'lowpass', 900, 120, 0.32, 0.9, 0.9, 0.002); tone(t, 'sine', 120, 50, 0.24, 0.5, 0.002); }, 'dier:choco': (t) => { for (let i = 0; i < 3; i++) tone(t + i * 0.06, 'sine', 320 + i * 60, 520 + i * 60, 0.05, 0.3); notes(t + 0.18, 'triangle', [G5, C6, E6], 0.05, 0.2, 0.11); }, 'dier:sleetje': (t) => syl(t, 0.3, [520, 700, 460], ['e', 'e', 'i'], 0.5, 0.25),
    'dier:renpaard': (t) => { syl(t, 0.6, [620, 880, 420], ['i', 'i', 'a'], 0.5, 0.45); for (let i = 0; i < 6; i++) burst(t + 0.1 + i * 0.09 + (i % 3) * 0.02, 'lowpass', 420, 110, 0.06, 0.5, 1, 0.002); }, 'dier:dressuur': (t) => { burst(t, 'bandpass', 480, 260, 0.24, 0.5, 1.2, 0.02); syl(t + 0.16, 0.4, [480, 620, 380], ['i', 'i', 'e'], 0.36, 0.4); }, 'dier:veulen': (t) => syl(t, 0.5, [820, 1150, 640], ['i', 'i', 'e'], 0.42, 0.4), 'dier:hoefijzer': (t) => { for (const [d, f] of [[0, 1480], [0.07, 2217]]) tone(t + d, 'triangle', f, f * 0.995, 0.5, 0.2, 0.001); burst(t, 'highpass', 4200, 3000, 0.03, 0.4, 1.4, 0.001); }, 'dier:jockey': (t) => { syl(t, 0.18, [260, 340], ['e', 'e'], 0.5, 0.25); syl(t + 0.22, 0.24, [300, 210], ['a', 'a'], 0.5, 0.25); },
    'dier:spiegelei': (t) => { for (let i = 0; i < 12; i++) burst(t + i * 0.04, 'highpass', 4000 + (i * 511) % 2600, 3000, 0.03, 0.26, 1, 0.001); tone(t, 'sine', 520, 180, 0.3, 0.3, 0.004); }, 'dier:keukenei': (t) => { burst(t, 'bandpass', 2400, 1200, 0.05, 0.8, 1.8, 0.001); burst(t + 0.06, 'lowpass', 1200, 260, 0.16, 0.6, 1, 0.004); }, 'dier:deegrol': (t) => { for (let i = 0; i < 4; i++) burst(t + i * 0.07, 'lowpass', 460, 160, 0.06, 0.5, 1, 0.004); tone(t + 0.26, 'triangle', 260, 120, 0.16, 0.7, 0.001); }, 'dier:peper': (t) => { syl(t, 0.32, [300, 420], ['a', 'a'], 0.4, 0.6); syl(t + 0.4, 0.3, [520, 260], ['i', 'oe'], 0.8, 0.8); burst(t + 0.4, 'highpass', 2600, 1200, 0.28, 0.6, 0.8, 0.002); },
    'dier:garde': (t) => { for (let i = 0; i < 9; i++) { tone(t + i * 0.055, 'triangle', 1500 + (i % 3) * 240, 1300, 0.05, 0.16, 0.001); burst(t + i * 0.055, 'bandpass', 2200, 1500, 0.03, 0.26, 1.4, 0.001); } tone(t, 'sawtooth', 110, 130, 0.5, 0.12, 0.03); }, 'dier:druppel': (t) => { tone(t, 'sine', 900, 260, 0.09, 0.5, 0.001); tone(t + 0.09, 'sine', 420, 1150, 0.1, 0.4, 0.001); burst(t + 0.08, 'lowpass', 2400, 600, 0.22, 0.34, 0.9, 0.004); }, 'dier:bes': (t) => { burst(t, 'bandpass', 1300, 600, 0.07, 0.5, 1.2, 0.001); notes(t + 0.07, 'triangle', [C6, E6, G6], 0.045, 0.2, 0.12); }, 'dier:koekje': (t) => { syl(t, 0.14, [1250, 1500, 1100], ['i', 'i'], 0.4, 0.2); for (const d of [0.12, 0.17]) burst(t + d, 'bandpass', 2600, 1600, 0.03, 0.5, 1.6, 0.001); },
    'dier:dansers': (t) => { [[0, 523], [0.2, 784], [0.36, 784], [0.52, 659], [0.72, 1047], [0.88, 1047]].forEach(([d, f]) => tone(t + d, 'triangle', f, f, 0.24, 0.16, 0.004)); }, 'dier:ijsbeeld': (t) => { for (let i = 0; i < 9; i++) { const f = 2300 + (i * 533) % 2100; tone(t + i * 0.04, 'triangle', f, f * 0.94, 0.14, 0.12, 0.001); } burst(t, 'lowpass', 2600, 300, 0.2, 0.6, 0.9, 0.001); }, 'dier:luster': (t) => { for (let i = 0; i < 12; i++) { const f = 2600 + (i * 397) % 2200; tone(t + i * 0.055, 'triangle', f, f, 0.22, 0.07, 0.001); } }, 'dier:butler': (t) => { for (let i = 0; i < 7; i++) { const f = 1300 + (i * 419) % 1700; tone(t + i * 0.05, 'triangle', f, f * 0.98, 0.16, 0.13, 0.001); burst(t + i * 0.05, 'bandpass', 3000, 2200, 0.02, 0.3, 1.8, 0.001); } }, 'dier:muiltje': (t) => notes(t, 'triangle', [2093, 2637, 3136, 4186], 0.055, 0.4, 0.1),
    'dier:koopman': (t) => { syl(t, 0.2, [230, 320], ['e', 'a'], 0.5, 0.25); syl(t + 0.24, 0.26, [320, 200], ['o', 'a'], 0.5, 0.25); }, 'dier:kruik': (t) => { burst(t, 'bandpass', 1500, 700, 0.09, 0.9, 1.1, 0.001); for (let i = 0; i < 6; i++) { const f = 700 + (i * 331) % 900; tone(t + 0.03 + i * 0.035, 'triangle', f, f * 0.9, 0.07, 0.2, 0.001); } }, 'dier:handkar': (t) => { burst(t, 'lowpass', 900, 140, 0.2, 0.8, 0.9, 0.001); for (let i = 0; i < 5; i++) tone(t + 0.12 + i * 0.09, 'sine', 210 - i * 14, 100, 0.08, 0.42, 0.001); }, 'dier:cobra': (t) => { burst(t, 'highpass', 5200, 7000, 0.55, 0.36, 0.8, 0.04); tone(t + 0.4, 'triangle', 240, 460, 0.12, 0.3, 0.001); }, 'dier:kruiden': (t) => { burst(t, 'bandpass', 1500, 3400, 0.24, 0.4, 0.9, 0.01); notes(t + 0.05, 'triangle', [1319, 1397, 1661], 0.05, 0.18, 0.11); },
    'dier:karavaan': (t) => { syl(t, 0.7, [140, 190, 110], ['o', 'oe', 'a'], 0.7, 0.5); for (let i = 0; i < 6; i++) burst(t + 0.1 + i * 0.07, 'lowpass', 500, 240, 0.05, 0.3, 1, 0.004); }, 'dier:straatkat': (t) => syl(t, 0.5, [560, 1050, 620], ['i', 'a', 'oe'], 0.5, 0.3),
    'dier:reuzebal': (t) => { for (let i = 0; i < 8; i++) burst(t + i * 0.15, 'lowpass', 260 + i * 30, 70, 0.22, 0.5 + i * 0.06, 0.9, 0.04); tone(t, 'sine', 48, 74, 1.3, 0.5, 0.2); }, 'dier:ren': (t) => { for (let i = 0; i < 18; i++) burst(t + i * 0.075 + (i % 3) * 0.018, 'lowpass', 460, 110, 0.05, 0.36 + i * 0.03, 1, 0.002); syl(t + 0.7, 0.55, [620, 900, 420], ['i', 'i', 'a'], 0.42, 0.45); }, 'dier:vorst': (t) => { for (let i = 0; i < 14; i++) { const f = 2000 + (i * 613) % 2600; tone(t + i * 0.09, 'triangle', f, f * 0.8, 0.09, 0.1, 0.001); burst(t + i * 0.09, 'bandpass', 3600, 1800, 0.05, 0.26, 1.6, 0.001); } burst(t, 'bandpass', 500, 1300, 1.3, 0.3, 1.2, 0.3); },
    // ---- ronde 3, tweede helft: Onweer, Circus, Parijs, Uitbarsting en Neonstad (terugval zolang de opnames niet geladen zijn)
    laad: (t) => { tikjes(t, 6, 0.04, 4200, 0.3, 'highpass'); tone(t, 'sawtooth', 180, 720, 0.28, 0.12, 0.01); }, opgeladen: (t) => { burst(t, 'lowpass', 2600, 60, 0.9, 0.9, 0.8, 0.001); tone(t, 'sawtooth', 160, 1300, 0.6, 0.12, 0.02); notes(t + 0.12, 'triangle', [C6, E6, G6, 2093], 0.05, 0.24, 0.12); }, afleider: (t) => { burst(t, 'lowpass', 3200, 45, 1.3, 1, 0.8, 0.001); tikjes(t, 14, 0.05, 3800, 0.34, 'highpass'); tone(t, 'sawtooth', 90, 900, 0.8, 0.1, 0.03); },
    hoepel: (t) => { burst(t, 'bandpass', 500, 2600, 0.34, 0.4, 0.9, 0.04); notes(t + 0.05, 'triangle', [G5, E6], 0.05, 0.18, 0.13); }, applaus: (t) => { tikjes(t + 0.1, 26, 0.045, 1500, 0.24); notes(t, 'square', [C5, E5, G5, C6], 0.08, 0.3, 0.07); }, splat: (t) => { burst(t, 'lowpass', 1500, 240, 0.26, 0.9, 1, 0.002); for (let i = 0; i < 4; i++) tone(t + 0.08 + i * 0.05, 'sine', 300 + i * 60, 460 + i * 60, 0.05, 0.22); },
    boem: (t) => { burst(t, 'lowpass', 900, 28, 2.2, 1, 0.7, 0.002); tone(t, 'sine', 84, 26, 1.6, 0.7, 0.002); tikjes(t + 0.5, 12, 0.12, 520, 0.4, 'lowpass'); }, groen: (t) => notes(t, 'triangle', [E6, 1976], 0.045, 0.16, 0.12), heet: (t) => { burst(t, 'highpass', 5200, 3000, 0.4, 0.34, 0.7, 0.01); tone(t, 'sine', 700, 1100, 0.1, 0.2); },
    poortdoek: (t) => { tikjes(t, 14, 0.032, 2600, 0.5, 'highpass'); burst(t, 'bandpass', 900, 3200, 0.45, 0.5, 0.9, 0.01); }, luchttaxi: (t) => { burst(t, 'bandpass', 300, 1600, 0.8, 0.4, 1.1, 0.1); for (const d of [0.3, 0.52]) notes(t + d, 'square', [587, 740], 0, 0.14, 0.09); }, taxilos: (t) => { burst(t, 'bandpass', 500, 2800, 0.6, 0.4, 1.1, 0.04); tone(t, 'sine', 240, 760, 0.5, 0.14, 0.04); },
    'dier:professor': (t) => syl(t, 0.45, [380, 700, 520], ['e', 'u', 'a'], 0.5, 0.25), 'dier:vat': (t) => { bonkje(t, 260, 0.6); for (let i = 0; i < 5; i++) tone(t + 0.1 + i * 0.05, 'sine', 260 + (i * 97) % 200, 520, 0.05, 0.22); }, 'dier:dakpan': (t) => { tikjes(t, 5, 0.05, 1700, 0.6); bonkje(t, 620, 0.3); }, 'dier:paraplu': (t) => { burst(t, 'lowpass', 1500, 300, 0.12, 0.7, 1, 0.002); tikjes(t + 0.12, 4, 0.07, 800, 0.3); }, 'dier:gloeilamp': (t) => notes(t, 'triangle', [G6, 2637], 0.05, 0.34, 0.15),
    'dier:bui': (t) => { burst(t, 'lowpass', 420, 60, 1.5, 0.8, 0.8, 0.2); for (const d of [0.5, 0.95]) { burst(t + d, 'highpass', 3600, 1400, 0.09, 0.5, 0.9, 0.001); burst(t + d + 0.03, 'lowpass', 1400, 70, 0.5, 0.7, 0.8, 0.002); } }, 'dier:eenwieler': (t) => { for (let i = 0; i < 4; i++) tone(t + i * 0.1, 'sine', i % 2 ? 1500 : 1150, i % 2 ? 1250 : 1400, 0.08, 0.14); notes(t + 0.4, 'triangle', [2093, 2093], 0.07, 0.2, 0.1); }, 'dier:acrobaat': (t) => { syl(t, 0.16, [420, 620], ['o', 'a'], 0.5, 0.2); burst(t + 0.1, 'bandpass', 600, 2400, 0.26, 0.26, 1, 0.03); },
    'dier:jongleur': (t) => { for (let i = 0; i < 6; i++) bonkje(t + i * 0.085 + (i % 2) * 0.02, 520 + (i * 137) % 260, 0.4); }, 'dier:neus': (t) => { tone(t, 'sawtooth', 420, 560, 0.09, 0.2, 0.004); tone(t + 0.12, 'sawtooth', 560, 330, 0.12, 0.2, 0.004); }, 'dier:clownauto': (t) => { for (const d of [0, 0.26]) { tone(t + d, 'sawtooth', 330, 392, 0.18, 0.16, 0.01); tone(t + d, 'square', 165, 196, 0.18, 0.1, 0.01); } }, 'dier:stelt': (t) => { for (const [d, f] of [[0, 640], [0.09, 480], [0.2, 720]]) bonkje(t + d, f, 0.5); },
    'dier:trommel': (t) => { tone(t, 'sine', 170, 58, 0.5, 0.9, 0.002); burst(t, 'lowpass', 900, 160, 0.1, 0.5, 1, 0.001); }, 'dier:halter': (t) => { for (let i = 0; i < 9; i++) burst(t + i * 0.14, 'lowpass', 300 + i * 24, 70, 0.2, 0.45 + i * 0.05, 1, 0.03); for (let i = 0; i < 4; i++) tone(t + i * 0.33, 'triangle', 210, 200, 0.3, 0.12, 0.002); }, 'dier:duiven': (t) => { tikjes(t, 8, 0.05, 900, 0.4, 'lowpass'); syl(t + 0.1, 0.34, [340, 430, 330], ['oe', 'oe', 'oe'], 0.34, 0.4); },
    'dier:ober': (t) => { for (let i = 0; i < 6; i++) tone(t + i * 0.055, 'triangle', 1500 + (i * 433) % 1200, 1300, 0.09, 0.18, 0.001); burst(t + 0.05, 'lowpass', 1800, 300, 0.2, 0.5, 1, 0.002); }, 'dier:schilder': (t) => { tikjes(t, 7, 0.03, 2400, 0.4, 'highpass'); bonkje(t + 0.24, 420, 0.5); bonkje(t + 0.36, 310, 0.5); }, 'dier:croissant': (t) => { tikjes(t, 6, 0.032, 2600, 0.5); notes(t + 0.16, 'triangle', [C6, G6], 0.05, 0.16, 0.1); }, 'dier:terras': (t) => { for (let i = 0; i < 7; i++) tone(t + i * 0.06, 'triangle', 1200 + (i * 517) % 1500, 1000, 0.07, 0.17, 0.001); bonkje(t, 240, 0.6); },
    'dier:poedel': (t) => { for (const d of [0, 0.22]) syl(t + d, 0.13, [760, 980, 700], ['a', 'a'], 0.5, 0.2); }, 'dier:mime': (t) => { bonkje(t, 180, 0.8); tone(t + 0.16, 'sine', 1300, 1750, 0.16, 0.1, 0.02); }, 'dier:macaron': (t) => tikjes(t, 7, 0.03, 1900, 0.5), 'dier:brommer': (t) => { for (let i = 0; i < 9; i++) tone(t + i * 0.055, 'sawtooth', 110, 84, 0.045, 0.24, 0.002); notes(t + 0.5, 'square', [660, 660], 0.12, 0.1, 0.09); },
    'dier:peloton': (t) => { tikjes(t, 24, 0.058, 3400, 0.2, 'highpass'); burst(t, 'bandpass', 500, 1500, 1.3, 0.24, 1, 0.4); notes(t + 0.7, 'triangle', [2093, 2349, 2093, 2349], 0.08, 0.24, 0.1); }, 'dier:dreumes': (t) => syl(t, 0.4, [860, 1240, 980], ['i', 'i', 'e'], 0.45, 0.25), 'dier:compy': (t) => { for (let i = 0; i < 5; i++) tone(t + i * 0.075, 'sine', 1400 + (i * 331) % 700, 2000 + (i * 211) % 500, 0.06, 0.2, 0.003); }, 'dier:lavabom': (t) => { burst(t, 'lowpass', 700, 50, 0.4, 0.9, 0.8, 0.002); burst(t + 0.12, 'highpass', 4800, 2600, 0.5, 0.3, 0.7, 0.02); },
    'dier:vluchter': (t) => { syl(t, 0.4, [150, 190, 110], ['o', 'u', 'o'], 0.7, 0.5); for (let i = 0; i < 4; i++) burst(t + 0.2 + i * 0.14, 'lowpass', 300, 70, 0.1, 0.7, 1, 0.002); }, 'dier:geiser': (t) => { burst(t, 'highpass', 2200, 4600, 0.6, 0.5, 0.7, 0.03); burst(t, 'lowpass', 800, 200, 0.5, 0.6, 0.8, 0.01); }, 'dier:lavagolf': (t) => { burst(t, 'lowpass', 300, 900, 1.4, 0.8, 0.8, 0.3); for (let i = 0; i < 9; i++) tone(t + i * 0.14, 'sine', 90 + (i * 37) % 70, 210, 0.09, 0.36); },
    'dier:robohond': (t) => { for (const d of [0, 0.2]) tone(t + d, 'square', 880, 440, 0.1, 0.13, 0.003); }, 'dier:koerier': (t) => { tone(t, 'sawtooth', 210, 330, 0.34, 0.1, 0.02); bonkje(t + 0.18, 260, 0.5); }, 'dier:zweefauto': (t) => { notes(t, 'square', [587, 740], 0, 0.2, 0.1); bonkje(t + 0.02, 200, 0.5); }, 'dier:noedels': (t) => tone(t, 'sawtooth', 260, 900, 0.32, 0.12, 0.05), 'dier:veegbot': (t) => { tikjes(t, 9, 0.05, 2200, 0.24); tone(t + 0.42, 'square', 1175, 1175, 0.1, 0.09, 0.003); },
    'dier:drone': (t) => { tone(t, 'sawtooth', 160, 520, 0.26, 0.16, 0.01); tone(t, 'sine', 220, 640, 0.2, 0.3, 0.003); }, 'dier:politie': (t) => { for (let i = 0; i < 6; i++) tone(t + i * 0.24, 'square', i % 2 ? 1100 : 740, i % 2 ? 740 : 1100, 0.23, 0.06 + i * 0.014, 0.01); },
    // ronde 4, eerste helft: Nachtslalom, Molens, Draak, IJsbeer en Wonderlamp
    slalom: (t) => { bonkje(t, 760, 0.4); tikjes(t + 0.01, 3, 0.03, 2600, 0.3); }, slalomstrak: (t) => { bonkje(t, 900, 0.5); notes(t + 0.02, 'triangle', [E6, G6], 0.05, 0.16, 0.13); }, slalomrij: (t) => { notes(t, 'triangle', [C6, E6, G6], 0.06, 0.2, 0.13); tikjes(t + 0.08, 12, 0.045, 1500, 0.22); }, slalomvol: (t) => { tikjes(t, 34, 0.045, 1500, 0.28); notes(t, 'square', [C5, E5, G5, C6, E6, G6], 0.08, 0.34, 0.08); }, slalommis: (t) => { tone(t, 'square', 196, 150, 0.2, 0.12, 0.004); tone(t + 0.1, 'square', 150, 110, 0.22, 0.12, 0.004); },
    wiek: (t) => { burst(t, 'bandpass', 260, 1500, 0.5, 0.5, 0.9, 0.08); tone(t, 'sawtooth', 150, 96, 0.3, 0.12, 0.02); bonkje(t + 0.02, 300, 0.5); }, draakjes: (t) => { tikjes(t, 8, 0.04, 2300, 0.5); for (const d of [0.2, 0.36, 0.5]) syl(t + d, 0.16, [560, 820, 520], ['e', 'a'], 0.5, 0.3); }, draaknies: (t) => { syl(t, 0.34, [240, 520], ['a', 'a'], 0.6, 0.4); burst(t + 0.34, 'lowpass', 2600, 160, 0.8, 1, 0.7, 0.004); burst(t + 0.34, 'bandpass', 700, 260, 0.7, 0.7, 0.8, 0.01); },
    welp: (t) => syl(t, 0.42, [420, 640, 500], ['o', 'e'], 0.5, 0.3), buikvol: (t) => { tone(t, 'sawtooth', 150, 96, 0.24, 0.24, 0.02); syl(t + 0.3, 0.3, [460, 620], ['m', 'a'], 0.4, 0.2); }, welpthuis: (t) => { syl(t, 0.6, [120, 170, 110], ['o', 'a', 'o'], 0.7, 0.5); syl(t + 0.5, 0.3, [560, 840, 640], ['i', 'e'], 0.45, 0.25); }, wens: (t) => { burst(t, 'lowpass', 1400, 300, 0.4, 0.6, 0.9, 0.01); notes(t + 0.06, 'triangle', [G5, C6, E6, G6, 2093], 0.055, 0.32, 0.13); }, kleiner: (t) => { tone(t, 'sine', 1300, 240, 0.4, 0.26, 0.005); burst(t + 0.36, 'bandpass', 900, 500, 0.08, 0.4, 1, 0.002); }, lamp: (t) => { burst(t, 'bandpass', 400, 3000, 0.7, 0.5, 0.9, 0.06); notes(t + 0.15, 'triangle', [E5, G5, C6, E6, G6], 0.06, 0.34, 0.12); },
    'dier:fakkel': (t) => { burst(t, 'bandpass', 500, 1500, 0.3, 0.4, 0.8, 0.02); bonkje(t + 0.05, 420, 0.5); bonkje(t + 0.14, 560, 0.4); }, 'dier:tinkel': (t) => { for (const d of [0, 0.17]) { tone(t + d, 'square', 540, 536, 0.26, 0.1, 0.001); tone(t + d, 'triangle', 812, 806, 0.32, 0.2, 0.001); } }, 'dier:camman': (t) => { tikjes(t, 5, 0.06, 3600, 0.4, 'highpass'); bonkje(t + 0.3, 380, 0.5); }, 'dier:mascotte': (t) => { burst(t, 'bandpass', 1700, 900, 0.07, 0.8, 0.9, 0.001); tone(t + 0.1, 'sine', 700, 1300, 0.12, 0.22, 0.004); }, 'dier:valmat': (t) => { burst(t, 'lowpass', 700, 120, 0.26, 0.9, 0.9, 0.003); tone(t, 'sine', 140, 70, 0.2, 0.5, 0.003); }, 'dier:trainer': (t) => { for (const d of [0, 0.22]) { tone(t + d, 'square', 2300, 2360, 0.16, 0.07, 0.004); burst(t + d, 'highpass', 4000, 4200, 0.15, 0.14, 0.9, 0.004); } },
    'dier:koebel': (t) => { for (let i = 0; i < 6; i++) { tone(t + i * 0.25, 'square', 262, 258, 0.34, 0.08 + i * 0.012, 0.001); tone(t + i * 0.25, 'triangle', 392, 388, 0.4, 0.18 + i * 0.02, 0.001); burst(t + i * 0.25, 'lowpass', 300, 80, 0.16, 0.5, 1, 0.01); } }, 'dier:luchtkussen': (t) => { tone(t, 'sine', 110, 420, 0.34, 0.6, 0.003); burst(t, 'lowpass', 900, 240, 0.24, 0.5, 0.9, 0.003); }, 'dier:reuzemolen': (t) => { bonkje(t, 210, 0.9); burst(t, 'bandpass', 900, 300, 0.28, 0.5, 0.8, 0.002); }, 'dier:fietser': (t) => { for (const d of [0, 0.2]) tikjes(t + d, 5, 0.028, 3300, 0.3, 'highpass'); notes(t, 'triangle', [2349, 2349], 0.2, 0.22, 0.12); }, 'dier:zwanen': (t) => { burst(t, 'highpass', 2400, 1700, 0.32, 0.4, 0.8, 0.03); for (let i = 0; i < 4; i++) tone(t + 0.2 + i * 0.09, 'sine', 1900, 2300, 0.05, 0.16, 0.003); },
    'dier:tulp': (t) => { tikjes(t, 4, 0.03, 3000, 0.3, 'highpass'); tone(t + 0.1, 'sine', 620, 1180, 0.08, 0.3, 0.002); }, 'dier:kaasduo': (t) => { for (const [d, f] of [[0, 190], [0.12, 160], [0.22, 205]]) bonkje(t + d, f, 0.6); }, 'dier:meelzak': (t) => { burst(t, 'lowpass', 1300, 260, 0.36, 0.9, 0.7, 0.004); tone(t, 'sine', 120, 64, 0.14, 0.5, 0.002); }, 'dier:klomp': (t) => { bonkje(t, 420, 0.8); bonkje(t + 0.1, 330, 0.5); tone(t + 0.2, 'sine', 2100, 2700, 0.07, 0.14, 0.003); }, 'dier:wafel': (t) => tikjes(t, 7, 0.032, 2100, 0.55), 'dier:ooievaar': (t) => { for (let i = 0; i < 11; i++) bonkje(t + i * 0.045, 900 + (i % 2) * 160, 0.34); }, 'dier:boezwaan': (t) => { burst(t, 'highpass', 1500, 3000, 0.7, 0.5, 0.7, 0.1); for (let i = 0; i < 5; i++) burst(t + 0.3 + i * 0.2, 'lowpass', 520, 160, 0.14, 0.7, 0.9, 0.02); syl(t + 0.55, 0.3, [330, 280], ['o', 'e'], 0.45, 0.4); },
    'dier:drakenei': (t) => { tikjes(t, 5, 0.035, 2400, 0.5); tone(t + 0.18, 'sine', 900, 1500, 0.1, 0.2, 0.004); }, 'dier:vuurkop': (t) => { burst(t, 'bandpass', 420, 1200, 0.6, 0.8, 0.7, 0.03); burst(t, 'lowpass', 500, 160, 0.6, 0.6, 0.8, 0.02); }, 'dier:pilaar': (t) => { tone(t, 'sine', 96, 40, 0.5, 0.8, 0.003); burst(t, 'lowpass', 900, 100, 0.6, 0.8, 0.8, 0.004); tikjes(t + 0.18, 9, 0.05, 700, 0.5, 'lowpass'); }, 'dier:draakje': (t) => { syl(t, 0.16, [620, 900], ['i', 'e'], 0.45, 0.25); burst(t + 0.18, 'bandpass', 900, 2200, 0.18, 0.4, 0.8, 0.01); }, 'dier:schub': (t) => { burst(t, 'highpass', 4200, 6400, 0.24, 0.3, 0.8, 0.004); notes(t, 'triangle', [G5, C6, G6], 0.035, 0.26, 0.12); }, 'dier:stekel': (t) => { bonkje(t, 520, 0.7); tone(t, 'triangle', 330, 420, 0.16, 0.3, 0.002); }, 'dier:drakennest': (t) => { tikjes(t, 6, 0.03, 1300, 0.5); tone(t + 0.02, 'sine', 130, 420, 0.3, 0.5, 0.004); },
    'dier:vuurdraak': (t) => { syl(t, 0.9, [110, 190, 90], ['a', 'o', 'a'], 0.9, 0.8); for (let i = 0; i < 4; i++) burst(t + 0.2 + i * 0.36, 'lowpass', 480, 120, 0.24, 0.8, 0.9, 0.04); burst(t + 0.7, 'bandpass', 500, 1400, 0.8, 0.5, 0.7, 0.1); }, 'dier:vis': (t) => { for (let i = 0; i < 3; i++) burst(t + i * 0.07, 'lowpass', 900, 300, 0.05, 0.6, 1, 0.002); tone(t + 0.24, 'sine', 420, 180, 0.1, 0.4, 0.004); }, 'dier:walrus': (t) => { syl(t, 0.4, [130, 180, 110], ['o', 'u'], 0.8, 0.6); tone(t, 'sine', 100, 260, 0.2, 0.5, 0.004); }, 'dier:narwal': (t) => { burst(t, 'highpass', 1500, 3400, 0.5, 0.5, 0.7, 0.01); tone(t + 0.1, 'sine', 700, 1300, 0.4, 0.2, 0.05); }, 'dier:poolvos': (t) => syl(t, 0.14, [780, 1000, 620], ['a', 'i'], 0.5, 0.3), 'dier:puffin': (t) => { syl(t, 0.34, [210, 260, 200], ['o', 'a'], 0.5, 0.5); tikjes(t + 0.1, 6, 0.045, 800, 0.4, 'lowpass'); },
    'dier:mamabeer': (t) => { syl(t, 0.7, [96, 150, 84], ['o', 'a', 'o'], 0.9, 0.7); for (let i = 0; i < 6; i++) burst(t + 0.3 + i * 0.17, 'lowpass', 340, 70, 0.12, 0.6 + i * 0.05, 1, 0.003); }, 'dier:hapkist': (t) => { bonkje(t, 260, 0.8); bonkje(t + 0.18, 240, 0.8); for (let i = 0; i < 5; i++) tone(t + 0.05 + i * 0.05, 'triangle', 2300 + (i * 517) % 1400, 2300, 0.08, 0.12, 0.001); }, 'dier:dukaat': (t) => { for (let i = 0; i < 7; i++) tone(t + i * (0.1 - i * 0.008), 'triangle', 1760, 1740, 0.12, 0.2, 0.001); }, 'dier:lampje': (t) => { burst(t, 'highpass', 3000, 5000, 0.12, 0.26, 0.9, 0.02); burst(t + 0.14, 'highpass', 5000, 3000, 0.12, 0.26, 0.9, 0.02); notes(t + 0.2, 'triangle', [C6, G6], 0.06, 0.3, 0.13); }, 'dier:gouddief': (t) => { syl(t, 0.22, [900, 1200, 860], ['i', 'a'], 0.5, 0.3); for (let i = 0; i < 4; i++) tone(t + 0.16 + i * 0.045, 'triangle', 2400 + (i * 613) % 1200, 2400, 0.07, 0.12, 0.001); },
    'dier:goudzuil': (t) => { for (let i = 0; i < 16; i++) tone(t + i * 0.042, 'triangle', 1900 + (i * 733) % 2100, 1800, 0.08, 0.13, 0.001); burst(t, 'lowpass', 1200, 300, 0.3, 0.4, 0.9, 0.003); }, 'dier:goudgolf': (t) => { burst(t, 'lowpass', 260, 800, 1.4, 0.7, 0.8, 0.4); for (let i = 0; i < 28; i++) tone(t + i * 0.05, 'triangle', 1700 + (i * 733) % 2500, 1700, 0.07, 0.05 + i * 0.004, 0.001); }, 'dier:zweefkleed': (t) => { burst(t, 'bandpass', 500, 2400, 0.4, 0.5, 0.9, 0.03); notes(t + 0.04, 'triangle', [G5, C6, E6], 0.05, 0.26, 0.12); },
    // ronde 4, tweede helft: Steengroeve, Popcorn, Chinese Muur, Reuzenspin en Komeet
    dyna: (t) => { burst(t, 'lowpass', 1600, 50, 1.0, 1, 0.7, 0.002); tone(t, 'sine', 130, 34, 0.7, 0.7, 0.002); tikjes(t + 0.3, 10, 0.05, 900, 0.4, 'lowpass'); }, dynarij: (t) => { SHOTS.dyna(t); burst(t + 0.2, 'bandpass', 700, 4200, 0.8, 0.5, 0.9, 0.05); }, dynaver: (t) => { burst(t, 'lowpass', 500, 60, 0.6, 0.5, 0.8, 0.01); },
    helm: (t) => { bonkje(t, 620, 0.6); bonkje(t + 0.08, 820, 0.35); }, helmop: (t) => { bonkje(t, 520, 0.7); tikjes(t + 0.12, 2, 0.05, 3000, 0.4); notes(t + 0.2, 'triangle', [G5, C6], 0.07, 0.3, 0.14); }, graver: (t) => { tone(t, 'sawtooth', 120, 340, 0.6, 0.16, 0.05); burst(t + 0.5, 'bandpass', 900, 300, 0.3, 0.8, 0.9, 0.002); burst(t + 0.6, 'bandpass', 500, 3400, 0.6, 0.4, 0.9, 0.05); },
    pof: (t) => { burst(t, 'bandpass', 1900, 700, 0.06, 0.9, 1.1, 0.001); tone(t, 'sine', 420, 900, 0.05, 0.4, 0.001); }, popcorn: (t) => tikjes(t, 22, 0.045, 1700, 0.6), pan: (t) => { for (const f of [330, 498, 742]) tone(t, 'triangle', f, f * 0.97, 0.7, 0.24, 0.001); tikjes(t + 0.08, 20, 0.04, 1700, 0.5); burst(t + 0.05, 'bandpass', 500, 3200, 0.6, 0.4, 0.9, 0.04); },
    drakenspoor: (t) => { tone(t, 'sine', 170, 80, 0.2, 0.7, 0.002); burst(t + 0.16, 'highpass', 5200, 3800, 0.4, 0.4, 0.8, 0.002); }, drakendans: (t) => { for (let i = 0; i < 8; i++) tone(t + i * 0.09, 'sine', 170 + (i % 2) * 40, 90, 0.12, 0.6, 0.002); for (const d of [0.1, 0.46, 0.8]) burst(t + d, 'highpass', 5200, 3600, 0.4, 0.4, 0.8, 0.002); }, dansok: (t) => SHOTS.drakenspoor(t), dansmis: (t) => SHOTS.slalommis(t),
    rotje: (t) => { burst(t, 'bandpass', 2600, 900, 0.05, 0.9, 0.9, 0.001); burst(t, 'lowpass', 700, 200, 0.06, 0.5, 0.9, 0.001); }, rotjesvol: (t) => { for (let i = 0; i < 20; i++) burst(t + i * 0.05 + (i % 3) * 0.012, 'bandpass', 2200 + (i * 733) % 1400, 900, 0.05, 0.6, 0.9, 0.001); }, gong: (t) => { for (const [f, d, a] of [[98, 1.8, 0.7], [147, 1.6, 0.4], [208, 1.3, 0.3], [311, 1.0, 0.18], [466, 0.7, 0.1]]) tone(t, 'sine', f, f * 0.985, d, a, 0.006); burst(t, 'bandpass', 900, 500, 0.6, 0.3, 0.8, 0.004); },
    web: (t) => { tone(t, 'sawtooth', 190, 90, 0.4, 0.16, 0.02); burst(t, 'bandpass', 700, 240, 0.3, 0.5, 1.1, 0.01); }, webschot: (t) => { tone(t, 'triangle', 160, 900, 0.18, 0.5, 0.002); burst(t + 0.04, 'bandpass', 600, 3600, 0.4, 0.4, 1, 0.02); }, webtop: (t) => { notes(t, 'triangle', [C5, E5, G5, C6, E6, G6], 0.055, 0.34, 0.14); tone(t, 'triangle', 150, 1100, 0.3, 0.3, 0.002); }, plak: (t) => { for (const d of [0, 0.12, 0.22]) burst(t + d, 'lowpass', 900, 260, 0.1, 0.7, 1, 0.01); tone(t + 0.1, 'sine', 300, 120, 0.24, 0.3, 0.01); },
    gloei: (t) => { tone(t, 'sine', 620, 1240, 0.1, 0.4, 0.003); tone(t + 0.07, 'triangle', 1860, 2480, 0.14, 0.14, 0.003); }, school: (t) => { notes(t, 'triangle', [E5, G5, C6, E6, G6, 2093], 0.07, 0.4, 0.14); for (let i = 0; i < 8; i++) tone(t + i * 0.08, 'sine', 500 + (i * 211) % 700, 1300, 0.07, 0.16, 0.003); }, zwiep: (t) => { burst(t, 'bandpass', 300, 4600, 0.5, 0.7, 0.9, 0.2); burst(t + 0.5, 'highpass', 3000, 1200, 0.2, 0.7, 0.8, 0.001); tone(t + 0.5, 'sine', 160, 40, 0.5, 0.5, 0.002); },
    'dier:shovel': (t) => { for (const d of [0, 0.3]) tone(t + d, 'square', 1240, 1240, 0.17, 0.1, 0.004); tone(t, 'sawtooth', 62, 70, 0.6, 0.2, 0.03); }, 'dier:drilboor': (t) => { for (let i = 0; i < 9; i++) bonkje(t + i * 0.045, 240 + (i % 2) * 60, 0.6); }, 'dier:rotsblok': (t) => { tone(t, 'sine', 120, 42, 0.3, 0.8, 0.002); burst(t, 'lowpass', 1100, 140, 0.3, 0.8, 0.8, 0.002); tikjes(t + 0.18, 5, 0.05, 800, 0.4, 'lowpass'); }, 'dier:truckwiel': (t) => { tone(t, 'sine', 210, 90, 0.24, 0.8, 0.002); burst(t, 'lowpass', 600, 160, 0.12, 0.6, 0.9, 0.002); }, 'dier:losband': (t) => { tone(t, 'sine', 150, 420, 0.2, 0.6, 0.002); tone(t + 0.22, 'sine', 160, 360, 0.14, 0.4, 0.002); }, 'dier:mol': (t) => syl(t, 0.2, [820, 1150, 900], ['i', 'e'], 0.45, 0.2), 'dier:mijntruck': (t) => { tone(t, 'sawtooth', 54, 74, 1.0, 0.3, 0.1); tone(t, 'sawtooth', 81, 104, 1.0, 0.18, 0.1); burst(t, 'lowpass', 400, 120, 1.0, 0.5, 0.8, 0.1); },
    'dier:popdoos': (t) => { bonkje(t, 380, 0.5); tikjes(t + 0.05, 7, 0.04, 1500, 0.4); }, 'dier:kaartje': (t) => { burst(t, 'highpass', 3600, 5600, 0.06, 0.4, 0.9, 0.002); notes(t + 0.06, 'triangle', [E6, G6], 0.06, 0.3, 0.14); }, 'dier:filmrol': (t) => tikjes(t, 13, 0.034, 2400, 0.42), 'dier:hotdog': (t) => { for (const d of [0, 0.17]) syl(t + d, 0.1, [520, 660, 420], ['a', 'a', 'o'], 0.5, 0.35); }, 'dier:cola': (t) => { burst(t, 'highpass', 3200, 6200, 0.9, 0.5, 0.7, 0.02); burst(t, 'bandpass', 700, 2400, 0.5, 0.4, 0.8, 0.03); }, 'dier:zoutvat': (t) => { for (const d of [0, 0.14]) burst(t + d, 'highpass', 5200, 6800, 0.08, 0.5, 0.9, 0.01); }, 'dier:plof': (t) => { burst(t, 'lowpass', 1500, 260, 0.3, 0.8, 0.7, 0.004); tone(t, 'sine', 240, 110, 0.14, 0.4, 0.002); },
    'dier:panda': (t) => { syl(t, 0.24, [260, 340, 230], ['o', 'a'], 0.55, 0.35); burst(t + 0.2, 'lowpass', 500, 140, 0.24, 0.6, 0.9, 0.01); }, 'dier:lantaarn': (t) => { burst(t, 'highpass', 2800, 4200, 0.1, 0.26, 0.9, 0.01); notes(t + 0.04, 'triangle', [784, C6], 0.09, 0.4, 0.15); }, 'dier:kraanv': (t) => { for (const d of [0, 0.26]) syl(t + d, 0.2, [560, 740, 520], ['o', 'e'], 0.5, 0.4); }, 'dier:leeuwdans': (t) => { SHOTS.drakenspoor(t); burst(t + 0.4, 'highpass', 5400, 3600, 0.4, 0.4, 0.8, 0.002); }, 'dier:vliegeraar': (t) => { for (let i = 0; i < 6; i++) burst(t + i * 0.06, 'bandpass', 900, 1700, 0.05, 0.4, 0.9, 0.006); syl(t + 0.16, 0.24, [520, 700], ['e', 'i'], 0.4, 0.2); },
    'dier:kever': (t) => { tone(t, 'sawtooth', 96, 130, 0.5, 0.2, 0.03); tikjes(t, 5, 0.06, 2200, 0.4); }, 'dier:duizendp': (t) => { for (let i = 0; i < 15; i++) bonkje(t + i * 0.042, 900 + (i * 271) % 500, 0.26); }, 'dier:slak': (t) => { burst(t, 'lowpass', 700, 240, 0.3, 0.6, 1, 0.04); syl(t + 0.24, 0.4, [240, 210, 170], ['a', 'o'], 0.45, 0.2); }, 'dier:mot': (t) => { for (let i = 0; i < 8; i++) burst(t + i * 0.055, 'lowpass', 900, 300, 0.05, 0.5, 0.9, 0.008); }, 'dier:lichtworm': (t) => { tone(t, 'sine', 660, 990, 0.16, 0.4, 0.004); tone(t + 0.1, 'triangle', 1320, 1980, 0.2, 0.16, 0.004); },
    'dier:komeetbrok': (t) => { burst(t, 'highpass', 2200, 4800, 0.2, 0.7, 0.8, 0.001); tikjes(t + 0.05, 9, 0.035, 3800, 0.45, 'highpass'); tone(t, 'sine', 200, 70, 0.2, 0.5, 0.002); }, 'dier:sonde': (t) => { for (const [d, f] of [[0, 1180], [0.13, 1570], [0.26, 2090]]) tone(t + d, 'square', f, f, 0.09, 0.1, 0.003); }, 'dier:kwijt': (t) => { burst(t, 'lowpass', 1300, 400, 0.12, 0.6, 0.9, 0.006); tone(t + 0.12, 'sine', 420, 1100, 0.1, 0.4, 0.002); },
    'dier:bandstapel': (t) => { tone(t, 'sine', 110, 380, 0.3, 0.7, 0.002); burst(t, 'lowpass', 500, 150, 0.14, 0.5, 0.9, 0.002); }, 'dier:klapstoel': (t) => { bonkje(t, 300, 0.8); tone(t + 0.02, 'triangle', 180, 520, 0.2, 0.4, 0.002); }, 'dier:lampion': (t) => { tone(t, 'sine', 160, 460, 0.26, 0.7, 0.002); burst(t, 'bandpass', 1200, 600, 0.1, 0.5, 0.9, 0.002); }, 'dier:gloeizwam': (t) => { tone(t, 'sine', 130, 440, 0.3, 0.7, 0.002); notes(t + 0.12, 'triangle', [C6, G6], 0.06, 0.26, 0.1); }, 'dier:ruimtekwal': (t) => { tone(t, 'sine', 140, 400, 0.2, 0.7, 0.002); for (const d of [0.16, 0.28, 0.38]) tone(t + d, 'sine', 320, 430, 0.08, 0.3, 0.004); },
    'dier:remtruck': (t) => { tone(t, 'sawtooth', 58, 88, 1.5, 0.3, 0.2); for (const f of [233, 294]) tone(t + 0.6, 'square', f, f, 0.7, 0.12, 0.02); burst(t, 'highpass', 2600, 3600, 1.2, 0.24, 1.4, 0.2); }, 'dier:popkar': (t) => { tikjes(t, 26, 0.055, 1500, 0.4); for (let i = 0; i < 6; i++) tone(t + i * 0.24, 'triangle', 1760, 1750, 0.2, 0.2, 0.001); }, 'dier:steenleeuw': (t) => { burst(t, 'lowpass', 800, 200, 0.6, 0.7, 1.2, 0.1); syl(t + 0.4, 0.8, [120, 190, 100], ['a', 'o', 'a'], 0.8, 0.7); }, 'dier:sokkenspin': (t) => { for (let i = 0; i < 20; i++) bonkje(t + i * 0.055, 420 + (i % 3) * 90, 0.24 + i * 0.012); syl(t + 0.8, 0.3, [620, 860, 700], ['i', 'e'], 0.4, 0.3); }, 'dier:zonnevlam': (t) => { burst(t, 'bandpass', 380, 1300, 1.2, 0.8, 0.7, 0.3); burst(t, 'lowpass', 500, 160, 1.3, 0.6, 0.8, 0.2); for (let i = 0; i < 9; i++) tone(t + 1.0 + i * 0.045, 'sawtooth', 130, 110, 0.03, 0.24, 0.003); },
    // de Ruimte: zweven, lichtstralen, deuren, laser
    zweef: (t) => { tone(t, 'sine', 330, 660, 0.9, 0.16, 0.2); tone(t + 0.08, 'sine', 495, 990, 0.9, 0.1, 0.2); notes(t + 0.2, 'triangle', [C6, E6, G6], 0.12, 0.4, 0.06); burst(t, 'bandpass', 700, 2600, 0.9, 0.12, 1.2, 0.2); },
    ufo: (t) => { for (let i = 0; i < 7; i++) tone(t + i * 0.085, 'sine', 420 + i * 150, 700 + i * 170, 0.1, 0.22); burst(t, 'bandpass', 300, 3600, 0.75, 0.24, 1.4, 0.08); }, ufoMis: (t) => { for (const [d, a, b, L] of [[0, 311, 290, 0.2], [0.23, 277, 258, 0.2], [0.46, 233, 130, 0.55]]) tone(t + d, 'sawtooth', a, b, L, 0.13, 0.02); },
    ufoLos: (t) => { tone(t, 'square', 260, 1900, 0.34, 0.1); burst(t, 'bandpass', 400, 5200, 0.65, 0.32, 1.2, 0.02); notes(t + 0.14, 'triangle', [G5, C6, E6, G6], 0.05, 0.22, 0.13); }, ufoVal: (t) => { tone(t, 'sine', 960, 130, 0.55, 0.26); burst(t + 0.5, 'lowpass', 700, 70, 0.25, 0.42, 0.8); },
    hoos: (t) => { burst(t, 'bandpass', 260, 1900, 1.0, 0.46, 1.4, 0.12); tone(t, 'sine', 180, 640, 0.75, 0.16, 0.1); }, til: (t) => { for (let i = 0; i < 6; i++) tone(t + i * 0.09, 'sine', i % 2 ? 620 : 440, i % 2 ? 560 : 500, 0.09, 0.22); },
    schok: (t) => { for (let i = 0; i < 6; i++) burst(t + i * 0.05, 'highpass', 4400, 2300, 0.036, 0.36, 1.0); tone(t, 'sawtooth', 120, 88, 0.36, 0.22); }, sluis: (t) => { burst(t, 'highpass', 5200, 1300, 0.36, 0.28, 0.7); notes(t + 0.06, 'triangle', [E6, 2093], 0.06, 0.18, 0.14); },
    dicht: (t) => { burst(t, 'lowpass', 1000, 70, 0.45, 0.66, 0.8); notes(t, 'triangle', [622, 466, 311], 0.035, 0.3, 0.16); },
    'dier:rover': (t) => { for (let i = 0; i < 8; i++) burst(t + i * 0.07, 'lowpass', 340, 110, 0.06, 0.36, 0.9); for (const d of [0, 0.2]) notes(t + d, 'square', [415, 523], 0, 0.14, 0.08); }, 'dier:ijsblok': (t) => { burst(t, 'lowpass', 2600, 120, 0.4, 0.6, 0.8); for (const [d, f] of [[0, 2600], [0.04, 3400], [0.09, 2100], [0.16, 2900]]) { burst(t + d, 'highpass', f * 1.4, f, 0.08, 0.3, 1.0); tone(t + d, 'triangle', f, f * 0.7, 0.16, 0.08); } },
    'dier:satelliet': (t) => { for (const d of [0, 0.11, 0.3]) tone(t + d, 'square', 1480, 1480, 0.06, 0.09); notes(t, 'triangle', [1240, 930, 1480], 0.05, 0.2, 0.14); }, 'dier:astro': (t) => { tone(t, 'sine', 1250, 1250, 0.09, 0.14); syl(t + 0.12, 0.34, [330, 470, 560], ['i', 'oe', 'e'], 0.46, 0.3); tone(t + 0.5, 'sine', 1850, 1850, 0.09, 0.12); },
    'dier:zuurstof': (t) => { burst(t, 'highpass', 6400, 3000, 0.5, 0.26, 0.7, 0.02); notes(t + 0.08, 'triangle', [G5, C6, E6], 0.05, 0.18, 0.13); }, 'dier:schuif': (t) => { burst(t, 'lowpass', 1100, 90, 0.35, 0.6, 0.8); notes(t, 'triangle', [523, 392], 0.04, 0.26, 0.16); },
    'dier:zwerf': (t) => { tone(t, 'triangle', 300, 170, 0.14, 0.34); burst(t, 'bandpass', 1400, 500, 0.14, 0.34, 1.3); }, 'dier:puin': (t) => { for (const [d, f] of [[0, 900], [0.05, 1500], [0.1, 1100], [0.17, 700]]) burst(t + d, 'bandpass', f, f * 0.5, 0.07, 0.34, 1.3); }, 'dier:put': (t) => tone(t, 'sine', 1100, 180, 0.7, 0.24),
    'dier:zweefkoe': (t) => { syl(t, 1.0, [240, 300, 200], ['m', 'oe', 'oe'], 0.55); tone(t, 'sine', 700, 980, 0.5, 0.08, 0.1); tone(t + 0.45, 'sine', 980, 620, 0.55, 0.08, 0.05); }, 'dier:ufolicht': (t) => { for (let i = 0; i < 5; i++) tone(t + i * 0.1, 'sine', i % 2 ? 1040 : 760, i % 2 ? 900 : 860, 0.1, 0.16); },
    'dier:tegels': (t) => { burst(t, 'lowpass', 320, 45, 0.9, 0.62, 0.8, 0.04); for (const [d, f] of [[0.05, 2400], [0.16, 1900], [0.3, 2800], [0.42, 1500]]) { burst(t + d, 'highpass', f * 1.5, f, 0.07, 0.28, 1.0); tone(t + d, 'triangle', f, f * 0.55, 0.14, 0.09); } },
    'dier:tractor': (t) => { for (let i = 0; i < 9; i++) burst(t + i * 0.085, 'lowpass', 260, 90, 0.07, 0.36, 0.9); }, 'dier:pop': (t) => burst(t, 'bandpass', 900, 300, 0.25, 0.3, 0.8),
    ram: (t) => { burst(t, 'lowpass', 900, 120, 0.25, 0.5, 0.8); },
    pad: (t) => { tone(t, 'square', 520, 1560, 0.22, 0.1); burst(t, 'bandpass', 500, 4000, 0.35, 0.2, 1.2); },
    trickland: (t) => { notes(t, 'triangle', [E5, G5, C6], 0.06, 0.16); burst(t, 'bandpass', 500, 3600, 0.35, 0.16, 1.2); },
    rocket: (t) => { burst(t, 'bandpass', 200, 4200, 0.7, 0.3, 1.4, 0.04); tone(t, 'sawtooth', 90, 420, 0.65, 0.1, 0.04); },
    gate: (t) => notes(t, 'triangle', [G5, C6], 0.07, 0.14, 0.14),
    trick: (t) => notes(t, 'triangle', [C6, E6, G6], 0.05, 0.14, 0.14),
    star: (t) => notes(t, 'triangle', [E6, 2093], 0.05, 0.1, 0.09),                       // free ride: een sterretje gepakt (kort pling)
    vlok: (t) => notes(t, 'triangle', [E6], 0.05, 0.08, 0.07), sliert: (t) => notes(t, 'triangle', [C6, E6, G6, 2093, 2637], 0.06, 0.2, 0.14),   // een vlok van een sliert, en de hele sliert (sliert.js)
    starline: (t) => notes(t, 'triangle', [C6, E6, G6, 2093, 2637], 0.06, 0.2, 0.14),     // een hele sliert: volle boost
    bigstar: (t) => notes(t, 'triangle', [G5, C6, E6, G6, 2093], 0.07, 0.3, 0.13),        // free ride: een grote ster aan de bosrand gevonden
    doel: (t) => { tone(t, 'sine', G5, G5, 0.5, 0.1); tone(t + 0.13, 'sine', C6, C6, 0.8, 0.11); },   // free ride: een doel gehaald (zachte ting, geen fanfare)
    draft: (t) => burst(t, 'bandpass', 1200, 2400, 0.5, 0.3, 2, 0.1),
    cannon: (t) => { tone(t, 'sine', 160, 38, 0.5, 0.3); burst(t, 'lowpass', 2400, 120, 0.55, 0.24); tone(t + 0.08, 'sine', 400, 1400, 0.5, 0.1); },
    shortcut: (t) => notes(t, 'triangle', [C5, G5, C6], 0.08, 0.18),
    // misgaan
    crash: (t) => { burst(t, 'lowpass', 1800, 140, 0.45, 0.34); tone(t, 'sine', 120, 42, 0.3, 0.26); tone(t + 0.12, 'sawtooth', 500, 140, 0.35, 0.07); },
    fall: (t) => { tone(t, 'sine', 900, 120, 1.1, 0.16); burst(t + 1.0, 'lowpass', 900, 100, 0.4, 0.4); },
    ravine: (t) => { tone(t, 'sine', 700, 90, 0.9, 0.16); burst(t + 0.85, 'lowpass', 900, 100, 0.4, 0.4); },
    pushed: (t) => { tone(t, 'sine', 180, 80, 0.12, 0.3); burst(t, 'lowpass', 1200, 300, 0.1, 0.2); },
    push: (t) => { tone(t, 'sine', 220, 110, 0.1, 0.24); burst(t, 'lowpass', 1400, 400, 0.08, 0.14); },
    brakeEmpty: (t) => notes(t, 'square', [300, 220], 0.12, 0.14, 0.12),
    early: (t) => notes(t, 'square', [260, 180], 0.14, 0.2, 0.13),
    back: (t) => notes(t, 'triangle', [G5, E5, C5], 0.1, 0.2, 0.14),
    snow: (t) => burst(t, 'lowpass', 700, 180, 0.6, 0.4, 0.7, 0.05),
    hoop: (t) => { burst(t, 'lowpass', 900, 160, 0.42, 0.42, 0.7, 0.02); tone(t, 'sine', 110, 55, 0.2, 0.2); },   // plof in een sneeuwhoop
    hoopOk: (t) => { burst(t, 'bandpass', 1400, 500, 0.3, 0.34, 1.2); notes(t + 0.03, 'triangle', [G5, C6], 0.05, 0.12, 0.1); },   // met een boost erdoorheen
    wal: (t) => burst(t, 'lowpass', 800, 240, 0.3, 0.2, 0.7, 0.05),
    hit: (t) => { burst(t, 'lowpass', 2600, 300, 0.22, 0.4); tone(t, 'triangle', 520, 170, 0.35, 0.16); },
    rock: (t) => { burst(t, 'lowpass', 1500, 160, 0.3, 0.26); tone(t, 'sine', 140, 50, 0.25, 0.22); },
    slip: (t) => { tone(t, 'sine', 1300, 260, 0.6, 0.16); tone(t + 0.02, 'sine', 1340, 280, 0.6, 0.08); },
    buried: (t) => { burst(t, 'lowpass', 600, 60, 1.3, 0.34, 0.6, 0.05); tone(t, 'sine', 70, 34, 1.1, 0.3); },
    // items
    item: (t) => notes(t, 'triangle', [C6, E6, G6, 2093], 0.055, 0.14, 0.13),
    'use:thermos': (t) => SHOTS.boost(t),
    'use:bal': (t) => { burst(t, 'bandpass', 500, 2600, 0.2, 0.22, 1.5); tone(t, 'sine', 400, 700, 0.14, 0.08); },
    'use:bal3': (t) => SHOTS['use:bal'](t),
    'use:schild': (t) => notes(t, 'sine', [E5, G5, C6, E6], 0.07, 0.3, 0.12),
    'use:ijs': (t) => { tone(t, 'sine', 1900, 2600, 0.1, 0.1); tone(t + 0.09, 'sine', 2600, 1700, 0.25, 0.1); },
    'use:ster': (t) => notes(t, 'square', [C5, E5, G5, C6, E6, G6, 2093], 0.07, 0.14, 0.13),
    'use:storm': (t) => { burst(t, 'bandpass', 400, 1800, 1.1, 0.3, 3, 0.25); burst(t + 0.3, 'bandpass', 1600, 500, 1.0, 0.2, 3, 0.25); },
    'use:lawine': (t) => { burst(t, 'lowpass', 300, 900, 1.0, 0.3, 0.6, 0.3); tone(t, 'sine', 50, 90, 0.9, 0.26, 0.2); },
    storm: (t) => SHOTS['use:storm'](t),
    incoming: (t) => { for (let i = 0; i < 3; i++) tone(t + i * 0.22, 'square', 740, 520, 0.16, 0.1); },
    avalanche: (t) => { burst(t, 'lowpass', 200, 800, 1.2, 0.5, 0.6, 0.4); for (let i = 0; i < 2; i++) tone(t + i * 0.25, 'square', 620, 440, 0.18, 0.09); },
    avEnd: (t) => notes(t, 'triangle', [G5, C6, E6], 0.08, 0.22, 0.14),
    avStoot: (t) => { burst(t, 'lowpass', 120, 700, 1.1, 0.5, 0.6, 0.35); tone(t, 'sine', 42, 78, 1.0, 0.34, 0.3); tone(t + 0.05, 'sawtooth', 92, 138, 0.7, 0.07, 0.2); },   // ze komt: een dreun die aanzwelt
    drukgolf: (t) => { burst(t, 'bandpass', 260, 2600, 0.6, 0.4, 0.9, 0.05); tone(t, 'sine', 90, 260, 0.4, 0.2, 0.04); },
    uitgespuwd: (t) => { burst(t, 'bandpass', 1800, 420, 0.22, 0.5, 0.8); tone(t, 'sine', 160, 620, 0.18, 0.34); notes(t + 0.12, 'triangle', [G5, C6, E6], 0.05, 0.12, 0.12); },   // plop!
    shield: (t) => SHOTS['use:schild'](t),
    block: (t) => { tone(t, 'triangle', 1400, 1400, 0.25, 0.16); tone(t, 'triangle', 2100, 2100, 0.2, 0.1); burst(t, 'highpass', 3000, 3000, 0.1, 0.12); },
    geblokt: (t) => notes(t, 'square', [330, 262], 0.1, 0.14, 0.12),
    raak: (t) => notes(t, 'triangle', [G5, C6, G6], 0.06, 0.18, 0.15),
    knal: (t) => { burst(t, 'highpass', 1800, 900, 0.09, 0.5); burst(t + 0.01, 'lowpass', 900, 200, 0.18, 0.25); tone(t, 'sine', 220, 70, 0.12, 0.18); },   // ballon knapt
    finish: (t) => notes(t, 'square', [C5, E5, G5, C6, G5, C6, E6], 0.11, 0.22, 0.1),
  };

  // Stemmetjes van je eigen sleeër: stripfiguur-gebrabbel, ook zonder bestanden. Een zaagtand (de stembanden) door drie smalle filters (de
  // mond: formanten), zodat het als een klinker klinkt: 'a', 'oe', 'ie' ... Een lettergreep schuift van klinker naar klinker (a -> oe = "auw")
  // en van toonhoogte naar toonhoogte. Geen echte woorden, wel herkenbaar: "auw!", "whoe-hoew!", "hé!".
  const VOW = { a: [1000, 1550, 3200], e: [620, 2300, 3300], i: [400, 2900, 3700], o: [620, 1050, 3000], oe: [420, 950, 2800], u: [680, 1450, 3000], m: [300, 1100, 2600] };
  const FG = [1, 0.6, 0.28];   // hoe sterk elke formant klinkt
  // één lettergreep: start t, duur d, toon [van, (midden,) naar] in Hz, klinkers (pad), h = adem ervoor, peak = luidheid
  const syl = (t, d, pitch, vowels, peak = 0.5, h = 0) => {
    peak *= 0.8;   // net onder de effecten, die blijven het belangrijkst
    const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sawtooth';
    pitch.forEach((f, i) => { const at = t + d * i / Math.max(1, pitch.length - 1); if (i === 0) o.frequency.setValueAtTime(f, at); else o.frequency.exponentialRampToValueAtTime(f, at); });
    const lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = 5.5 + Math.random(); lg.gain.value = pitch[0] * 0.025; lfo.connect(lg).connect(o.frequency);   // wat trilling
    const a = Math.min(0.03, d * 0.25), r = Math.min(0.08, d * 0.35);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.setValueAtTime(peak, t + d - r); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    for (let k = 0; k < 3; k++) {
      const f = ctx.createBiquadFilter(), fg = ctx.createGain(); f.type = 'bandpass'; f.Q.value = 7 + k * 3; fg.gain.value = FG[k] * (2.4 + k * 1.2);
      vowels.forEach((v, i) => { const at = t + d * i / Math.max(1, vowels.length - 1), hz = VOW[v][k]; if (i === 0) f.frequency.setValueAtTime(hz, at); else f.frequency.linearRampToValueAtTime(hz, at); });
      o.connect(f).connect(fg).connect(g);
    }
    g.connect(out); o.start(t); o.stop(t + d + 0.05); lfo.start(t); lfo.stop(t + d + 0.05);
    if (h) burst(Math.max(0, t - 0.04), 'bandpass', 1400, 1100, 0.07, h, 1.2, 0.01);   // de h van "hé" en "hoew"
  };
  const V = () => 0.92 + Math.random() * 0.18;   // elke keer een tikje anders, zodat het niet gaat vervelen
  const VOICES = {
    crash: (t, k = V()) => syl(t, 0.42, [520 * k, 600 * k, 300 * k], ['a', 'a', 'oe']),                                      // "AUW!"
    fall: (t, k = V()) => syl(t, 1.15, [620 * k, 700 * k, 260 * k], ['a', 'a', 'a', 'o'], 0.42),                            // "aaaaah!" de afgrond in
    ravine: (t, k = V()) => VOICES.fall(t, k),
    buried: (t, k = V()) => { syl(t, 0.3, [300 * k, 260 * k], ['m', 'm'], 0.4); syl(t + 0.34, 0.32, [280 * k, 220 * k], ['m', 'u'], 0.35); },   // "mmm-mpf"
    rock: (t, k = V()) => syl(t, 0.22, [460 * k, 330 * k], ['o', 'e'], 0.45, 0.12),                                          // "oef"
    pushed: (t, k = V()) => syl(t, 0.26, [380 * k, 620 * k, 520 * k], ['e', 'e'], 0.5, 0.18),                               // "hé!"
    push: (t, k = V()) => syl(t, 0.2, [440 * k, 360 * k], ['u', 'a'], 0.45, 0.2),                                            // "hup!"
    boost: (t, k = V()) => { syl(t, 0.2, [360 * k, 480 * k], ['oe', 'oe'], 0.42); syl(t + 0.2, 0.45, [520 * k, 760 * k, 640 * k], ['oe', 'o', 'oe'], 0.5, 0.16); },   // "whoe-hoew!"
    jump: (t, k = V()) => syl(t, 0.4, [420 * k, 820 * k], ['i', 'i', 'e'], 0.4, 0.08),                                       // "wiee!"
    trickland: (t, k = V()) => { syl(t, 0.14, [440 * k, 500 * k], ['i', 'e'], 0.4); syl(t + 0.15, 0.36, [560 * k, 700 * k, 520 * k], ['a', 'a'], 0.48, 0.16); },   // "jiehaa!"
    hit: (t, k = V()) => syl(t, 0.24, [480 * k, 300 * k], ['o', 'u'], 0.5, 0.15),                                            // "oef!"
    slip: (t, k = V()) => { for (let i = 0; i < 3; i++) syl(t + i * 0.13, 0.13, [(560 - i * 60) * k, (500 - i * 60) * k], ['oe', 'i'], 0.36); },   // "oei-oei-oei"
    raak: (t, k = V()) => { for (let i = 0; i < 3; i++) syl(t + i * 0.12, 0.1, [(620 - i * 30) * k, (560 - i * 30) * k], ['a', 'a'], 0.4, 0.2); },   // "ha-ha-ha"
    item: (t, k = V()) => syl(t + 0.15, 0.32, [380 * k, 560 * k], ['o', 'o'], 0.38),                                         // "ooh!"
    brakeEmpty: (t, k = V()) => { syl(t, 0.16, [520 * k, 520 * k], ['o', 'u'], 0.42); syl(t + 0.2, 0.28, [400 * k, 340 * k], ['o', 'u'], 0.42); },   // "oh-oh"
    snow: (t, k = V()) => syl(t, 0.35, [340 * k, 300 * k], ['u', 'u'], 0.36),                                                // "uhh"
    avEnd: (t, k = V()) => syl(t, 0.5, [440 * k, 280 * k], ['i', 'oe'], 0.36, 0.22),                                         // "pfieuw"
    finish: (t, k = V()) => { syl(t + 0.3, 0.22, [520 * k, 620 * k], ['i', 'e'], 0.45); syl(t + 0.55, 0.5, [700 * k, 820 * k, 640 * k], ['e', 'e'], 0.5); },   // "jee-ej!"
  };
  // De pistebeheerder (beheerder.js): een scheidsrechtersfluitje (twee korte stoten met een rolletje erin), een zware brommende
  // mannenstem ("mm-grr-mopper", geen woorden) en de motor van zijn sneeuwscooter die de helling op komt.
  SHOTS['pb:fluit'] = (t) => {
    for (const [at, d] of [[0, 0.13], [0.18, 0.34]]) {
      const o = ctx.createOscillator(), g = ctx.createGain(), lfo = ctx.createOscillator(), lg = ctx.createGain(); o.type = 'sine'; o.frequency.value = 2650;
      lfo.frequency.value = 32; lg.gain.value = 160; lfo.connect(lg).connect(o.frequency);   // het balletje in het fluitje
      env(g, t + at, 0.012, 0.16, d); o.connect(g).connect(out); o.start(t + at); o.stop(t + at + d + 0.05); lfo.start(t + at); lfo.stop(t + at + d + 0.05);
      burst(t + at, 'bandpass', 2600, 2600, d, 0.05, 3, 0.01);   // de lucht erdoor
    }
  };
  SHOTS['pb:mopper'] = (t, k = V()) => { syl(t, 0.22, [150 * k, 135 * k], ['m', 'o'], 0.5); syl(t + 0.25, 0.18, [170 * k, 120 * k], ['u', 'e'], 0.46, 0.1); syl(t + 0.46, 0.34, [140 * k, 160 * k, 105 * k], ['o', 'a', 'm'], 0.5); };
  SHOTS['pb:motor'] = (t) => { tone(t, 'sawtooth', 62, 118, 0.9, 0.06, 0.08); tone(t, 'square', 31, 59, 0.9, 0.04, 0.08); burst(t, 'lowpass', 300, 700, 0.9, 0.06, 0.7, 0.08); };
  VOICES.ko = VOICES.wraak = VOICES.raak; VOICES.ko3 = VOICES.kortOk = VOICES.boost; VOICES.railtop = VOICES.trickland; VOICES.rakel2 = VOICES.jump; VOICES.pad = VOICES.boost; VOICES.rocket = VOICES.boost; VOICES.cannon = VOICES.jump; VOICES['use:thermos'] = VOICES.boost; VOICES['use:ster'] = VOICES.trickland;
  [1046.5, 1174.7, 1318.5, 1568, 1760, 2093, 2349.3, 2637, 3136, 3520].forEach((f, i) => { SHOTS['goudmunt' + i] = (t) => { tone(t, 'square', f, f, 0.045, 0.045); tone(t + 0.04, 'square', f * 1.5, f * 1.5, 0.13, 0.05); tone(t + 0.04, 'sine', f * 3, f * 3, 0.1, 0.03); }; });   // munten op een gouden piste: elke volgende een toon hoger
  { const q = toeters({ tone, burst, notes, syl }); for (const n in q) SHOTS['toet:' + n] = q[n]; }   // de toeters van de gekke sleeën (toeters.js)
  { const q = baasStemmen({ tone, burst, notes, syl }); for (const n in q) SHOTS['baas:' + n] = q[n]; }   // de bazen (baasstem.js)
  for (const n in VOICES) SHOTS['stem:' + n] = (t) => VOICES[n](t);   // zo rekent test/geluid.mjs ook elk stemmetje na
  return { SHOTS, noiseBuf };
}

// 0,1 s stilte als wav (8 kHz, 8 bit): genoeg voor iOS om in afspeelstand te gaan
const SILENT = (() => { const n = 800, b = new Uint8Array(44 + n), v = new DataView(b.buffer), w = (o, t) => { for (let i = 0; i < 4; i++) b[o + i] = t.charCodeAt(i); };
  w(0, 'RIFF'); v.setUint32(4, 36 + n, true); w(8, 'WAVE'); w(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); w(36, 'data'); v.setUint32(40, n, true); b.fill(128, 44);
  let str = ''; for (const x of b) str += String.fromCharCode(x); return 'data:audio/wav;base64,' + (typeof btoa !== 'undefined' ? btoa(str) : ''); })();

export function createSound() {
  let silentTag = null, ctx = null, master = null, S = null, on = true, loops = null, lastEv = {};
  try { on = localStorage.getItem(KEY) !== 'uit'; } catch (e) { /* geen opslag */ }
  const music = createMusic(); music.setSfx(on);   // muziek (music.js): zwijgt ook als het geluid uit staat, en heeft een eigen aan/uit
  const Ctx = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext);

  function unlock() {
    if (!Ctx) return;
    if (!ctx) {
      // iPhone/iPad: met de stilschakelaar op stil zwijgt Web Audio. Als 'playback' (zoals een video) klinkt het spel toch, net als YouTube.
      try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { /* oudere Safari */ }
      try { ctx = new Ctx(); } catch (e) { return; }
      master = ctx.createGain(); master.gain.value = on ? 0.8 : 0;
      const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 6;   // veel geluiden tegelijk mogen niet kraken
      master.connect(comp).connect(ctx.destination);
      music.attach(ctx, comp);
      S = buildSounds(ctx, master);
      loadVoices(); loadSfx();
      // doorlopende lagen: elk een ruisbron door een filter, met een eigen volume dat frame() bijstelt
      const layer = (kind, f, q, file) => { const s = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = S.noiseBuf; s.loop = true; fl.type = kind; fl.frequency.value = f; fl.Q.value = q; g.gain.value = 0; s.connect(fl).connect(g).connect(master); s.start(0, Math.random()); return { f: fl, g, s, file }; };
      loops = { wind: layer('bandpass', 500, 0.6, 'loop-wind'), glide: layer('lowpass', 500, 0.5, 'loop-glijden'), slide: layer('highpass', 2600, 0.7), roar: layer('bandpass', 260, 1.4, 'loop-boost'), rumble: layer('lowpass', 110, 0.7, 'loop-lawine') };
    }
    if (asleep) { if (typeof document !== 'undefined' && document.hidden) return; wake(); }
    if (ctx.state !== 'running') ctx.resume().catch(() => {});   // ook 'interrupted' (iOS na een oproep of het slot)
    // oudere iOS zonder audioSession: een stil <audio>-fragment zet het toestel in afspeelstand, zodat de stilschakelaar het spel niet dempt
    if (!silentTag && typeof Audio !== 'undefined' && !(typeof navigator !== 'undefined' && navigator.audioSession)) {
      try { silentTag = new Audio(SILENT); silentTag.setAttribute('playsinline', ''); silentTag.loop = true; silentTag.volume = 0.01; const pr = silentTag.play(); if (pr) pr.catch(() => { silentTag = null; }); } catch (e) { silentTag = null; }
    }
  }

  // Vergrendeld scherm of een andere app (20 dec, Andy: "als ik de iPhone lock, dan blijven de geluidjes spelen"): als 'playback' speelt
  // iOS gewoon door op de achtergrond. Daarom: meteen stil, de lagen op nul en de AudioContext gepauzeerd. Terug in beeld: weer aan
  // (en anders bij de eerste aanraking via unlock()).
  let asleep = false;
  function sleep() {
    if (asleep) return; asleep = true;
    if (silentTag) { try { silentTag.pause(); } catch (e) { /* niets */ } }
    if (!ctx) return;
    try { master.gain.cancelScheduledValues(ctx.currentTime); master.gain.value = 0; if (loops) for (const l of Object.values(loops)) { l.g.gain.cancelScheduledValues(ctx.currentTime); l.g.gain.value = 0; } } catch (e) { /* niets */ }
    if (ctx.state === 'running') ctx.suspend().catch(() => {});
  }
  function wake() {
    if (!asleep) return; asleep = false;
    if (silentTag) { try { const pr = silentTag.play(); if (pr) pr.catch(() => {}); } catch (e) { /* niets */ } }
    if (!ctx) return;
    master.gain.value = on ? 0.8 : 0;
    if (ctx.state !== 'running') ctx.resume().catch(() => {});
  }
  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', () => { if (document.hidden) sleep(); else wake(); });
    window.addEventListener('pagehide', sleep); window.addEventListener('pageshow', () => { if (!document.hidden) wake(); });
    document.addEventListener('freeze', sleep);
  }

  // kort geluid bij een gebeurtenis; dezelfde gebeurtenis niet vaker dan om de 60 ms (een rij bobbels, twee treffers in één stap)
  // `toon` maakt een echt geluid hoger of lager: een reeks poortjes klinkt zo steeds hoger
  function ev(name, toon = 1) {
    if (!ctx || !on || asleep || ctx.state !== 'running') return;
    const fn = S.SHOTS[name]; if (!fn && !(santa && KERST_OF[name])) return;
    const t = ctx.currentTime; if (lastEv[name] != null && t - lastEv[name] < 0.06) return;
    lastEv[name] = t; const sx = SFX[SFX_ALIAS[name] || name]; if (sx) playSfx(SFX_ALIAS[name] || name, sx, t + 0.005, toon, ZACHTER[name]); else if (fn) fn(t + 0.005);
    if (BIG[name]) music.duck(0.45, 0.7);   // de muziek even zachter bij een klap
    voice(name, t);
  }

  // een stemmetje bij de gebeurtenis, maar nooit twee door elkaar; boosts zijn vaak, dus daar hoogstens om de 2,5 s een "whoe-hoew"
  let talkUntil = 0; const lastVoice = {};
  const BIG = { 'baas:ko': 1, 'baas:au': 1, 'baas:win': 1, 'baas:intro': 1, ko: 1, wraak: 1, crash: 1, fall: 1, ravine: 1, buried: 1, pushed: 1, hit: 1, finish: 1 };   // deze mogen een ander stemmetje onderbreken
  const GAP = { boost: 2.5, pad: 2.5, rocket: 2.5, jump: 1.5, item: 2, snow: 3, raak: 1 };
  // Met het kerstmanpak aan zegt je slee op vier momenten "Ho-ho-ho" in plaats van het kinderstemmetje (de rest blijft het kind).
  let santa = false, winning = () => false;
  const KERST_OF = { go: 'kerst-start', boost: 'kerst-boost', pad: 'kerst-boost', rocket: 'kerst-boost', 'use:thermos': 'kerst-boost', inhaal: 'kerst-inhalen', finish: 'kerst-start' };
  const KERST_GAP = { boost: 3, pad: 3, rocket: 3, 'use:thermos': 3, inhaal: 5 };
  function voice(name, t) {
    if (santa && KERST_OF[name]) {
      const id = name === 'finish' && winning() ? 'kerst-winst' : KERST_OF[name], buf = SAMPLES[id];
      if (buf) {
        if (t < talkUntil && name !== 'finish') return;
        const gap = KERST_GAP[name] || 0.8; if (lastVoice['k:' + name] != null && t - lastVoice['k:' + name] < gap) return; lastVoice['k:' + name] = t;
        const src = ctx.createBufferSource(), g = ctx.createGain(); src.buffer = buf; g.gain.value = 0.85; src.connect(g).connect(master); src.start(t + 0.03); talkUntil = t + buf.duration; music.duck(0.5, buf.duration); return;
      }
    }
    const fn = S.SHOTS['stem:' + name]; if (!fn) return;
    if (t < talkUntil && !BIG[name]) return;
    const gap = GAP[name] || 0.8; if (lastVoice[name] != null && t - lastVoice[name] < gap) return;
    lastVoice[name] = t;
    const base = SAMPLE_OF[name] || name, alt = VARIANTS[base];
    const buf = SAMPLES[alt ? alt[Math.floor(Math.random() * alt.length)] : base] || SAMPLES[base];
    if (buf) { const src = ctx.createBufferSource(), g = ctx.createGain(); src.buffer = buf; src.playbackRate.value = 0.96 + Math.random() * 0.08; g.gain.value = 0.75; src.connect(g).connect(master); src.start(t + 0.03); talkUntil = t + buf.duration; music.duck(0.55, buf.duration); return; }
    talkUntil = t + 0.7; fn(t + 0.04);
  }

  // Echte kinderstemmen: zitten in het spel zelf (VOICE_MP3), worden bij de eerste aanraking één keer omgezet. Lukt dat niet, dan blijft
  // het stripfiguur-gebrabbel hierboven.
  const SAMPLES = {};
  const VARIANTS = { jump: ['jump', 'jump2', 'jump3'], push: ['push', 'push2', 'push3', 'push4'], pushed: ['pushed', 'pushed2'], raak: ['raak', 'raak2', 'raak3', 'raak4'], slip: ['slip', 'slip2'], trickland: ['trickland', 'trickland2'] };
  const SAMPLE_OF = { ko: 'raak', wraak: 'raak', ko3: 'boost', railtop: 'trickland', kortOk: 'boost', rakel2: 'jump', ravine: 'fall', pad: 'boost', veer: 'jump', rail: 'jump', vuur: 'boost', ijs: 'boost', bliksem: 'boost', vleugels: 'jump', raket: 'boost', ram: 'push', rocket: 'boost', 'use:thermos': 'boost', cannon: 'jump', 'use:ster': 'trickland' };
  let voicesAsked = false;
  function loadVoices() {
    if (voicesAsked || typeof atob === 'undefined') return; voicesAsked = true;
    for (const [n, b64] of Object.entries(VOICE_MP3)) {
      const bin = atob(b64), bytes = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      try { const pr = ctx.decodeAudioData(bytes.buffer, (b) => { SAMPLES[n] = b; }, () => {}); if (pr && pr.catch) pr.catch(() => {}); } catch (e) { /* oude browser */ }   // callback-vorm: ook oude Safari
    }
  }

  // Echte geluiden (ElevenLabs, 23 dec): docs/assets/geluid/<naam>.mp3, volume uit geluidlijst.js. Ze laden na de eerste aanraking;
  // tot een bestand er is (of als het niet laadt) klinkt het oude Web Audio-geluid. Elke keer een tikje andere toonhoogte, zodat het niet verveelt.
  const SFX = {}, SFX_ALIAS = { vlok: 'star', sliert: 'starline', 'use:thermos': 'boost', 'use:bal3': 'use:bal', storm: 'use:storm', 'dier:vonkarm': 'dier:zonwiel', 'dier:grondbloem': 'dier:vuurfontein', 'dier:geitje': 'dier:geit', 'dier:vuurbal': 'dier:lavabom', 'dier:ijsbrok': 'dier:ijsbeeld', wiektop: 'applaus', dynarij: 'dyna', dansok: 'drakenspoor', dansmis: 'slalommis' };
  let sfxAsked = false;
  function loadSfx() {
    if (sfxAsked || typeof fetch === 'undefined' || typeof location === 'undefined') return; sfxAsked = true;
    const base = (location.pathname.includes('/grijs/') ? '../' : '') + 'assets/geluid/';
    for (const name of Object.keys(GELUID)) {
      fetch(base + name.replace(/:/g, '-') + '.mp3').then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(r.status))).then((ab) => new Promise((ok, no) => { const pr = ctx.decodeAudioData(ab, ok, no); if (pr && pr.catch) pr.catch(no); })).then((buf) => {
        if (!name.startsWith('loop-')) { SFX[name] = buf; return; }
        // doorlopende laag: de ruis eruit, het echte geluid erin; het filter wordt doorzichtig (peaking zonder versterking)
        const l = loops && Object.values(loops).find((x) => x.file === name); if (!l) return;
        const src = ctx.createBufferSource(), gg = ctx.createGain(); src.buffer = buf; src.loop = true; gg.gain.value = GELUID[name];
        l.f.type = 'peaking'; l.f.gain.value = 0; src.connect(gg).connect(l.f); src.start(0, Math.random() * buf.duration);
        try { l.s.stop(); l.s.disconnect(); } catch (e) { /* al gestopt */ } l.s = src; l.echt = true;
      }).catch(() => {});
    }
  }
  const ZACHTER = { vlok: 0.7, sliert: 0.65 };   // twintig rijen per rit: dat mag niet vermoeien
  function playSfx(name, buf, t, toon = 1, kracht = 1) {
    const src = ctx.createBufferSource(), g = ctx.createGain(); src.buffer = buf; src.playbackRate.value = toon === 1 ? 0.96 + Math.random() * 0.08 : toon;
    g.gain.value = (GELUID[name] || 0.4) * kracht; src.connect(g).connect(master); src.start(t);
  }

  // elk beeld: de doorlopende lagen volgen de slee van de speler
  function frame(p, racing) {
    if (!ctx || !loops) return;
    const t = ctx.currentTime, set = (param, v) => param.setTargetAtTime(v, t, 0.08);
    const live = on && racing && p.mode === 'race', v = live ? Math.min(1.3, p.v / 30) : 0, ground = live && !p.air ? 1 : 0;
    set(loops.wind.g.gain, v * v * 0.13); set(loops.wind.f.frequency, 350 + v * 1300);
    for (const l of [loops.wind, loops.glide]) if (l.echt) set(l.s.playbackRate, 0.85 + 0.25 * Math.min(1, v));   // sneller = hoger
    set(loops.glide.g.gain, ground * v * 0.16); set(loops.glide.f.frequency, 300 + v * 900);
    set(loops.slide.g.gain, live && p.sliding ? 0.05 + 0.07 * (p.boost || 0) : live && p.braking ? 0.07 : 0);
    set(loops.roar.g.gain, live && (p.boosting || p.star > 0 || p.vuur > 0) ? 0.2 : 0); set(loops.roar.f.frequency, 220 + v * 260);
    const gap = live && p.av != null ? p.s - p.av : 99;
    set(loops.rumble.g.gain, gap < 60 ? 0.12 + 0.5 * Math.max(0, 1 - gap / 30) : 0);
  }

  function setOn(v) { on = !!v; music.setSfx(on); try { localStorage.setItem(KEY, on ? 'aan' : 'uit'); } catch (e) { /* geen opslag */ } if (master) master.gain.setTargetAtTime(on ? 0.8 : 0, ctx.currentTime, 0.03); if (on) unlock(); }
  // voor test/geluid.mjs: één kort geluid uitrekenen zonder het af te spelen, en de volumes van de doorlopende lagen
  async function probe(name) {
    const rate = 44100, off = new OfflineAudioContext(1, rate * 2.6, rate), g = off.createGain(); g.connect(off.destination);
    buildSounds(off, g).SHOTS[name](0.01); const d = (await off.startRendering()).getChannelData(0);
    let peak = 0, sum = 0, end = 0; for (let i = 0; i < d.length; i++) { const a = Math.abs(d[i]); if (!(a >= 0)) return { peak: NaN }; if (a > peak) peak = a; sum += a * a; if (a > 0.004) end = i; }
    return { peak: +peak.toFixed(3), rms: +Math.sqrt(sum / d.length).toFixed(4), sec: +(end / rate).toFixed(2) };
  }
  const names = () => { const off = new OfflineAudioContext(1, 4410, 44100); return Object.keys(buildSounds(off, off.destination).SHOTS); };
  const levels = () => (loops ? Object.fromEntries(Object.entries(loops).map(([k, l]) => [k, +l.g.gain.value.toFixed(3)])) : null);
  return { music, voices: () => Object.keys(SAMPLES), echt: () => Object.keys(SFX).length + Object.values(loops || {}).filter((l) => l.echt).length, setSanta: (on, win) => { santa = !!on; if (win) winning = win; }, isSanta: () => santa, unlock, ev, frame, setOn, isOn: () => on, state: () => (ctx ? ctx.state : 'geen'), probe, names, levels };
}
