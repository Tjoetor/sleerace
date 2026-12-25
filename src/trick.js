// Free ride als snelle trickrun (17 dec, Andy: "OK. Doen." op blad 41).
// In de lucht: één duim = draaien (180, 360, 540 ...), twee duimen = grab (hoe langer, hoe meer). Alles lossen vóór de landing, anders crash.
// Een nette landing met een trick = combo +1, zolang je binnen COMBO_T seconden weer springt. Een crash kost de combo, niet je punten.
// Alleen op de eigen slee in free ride (sim.js roept dit aan); races houden de tik-trick op de schans.
export const TRICK = {
  SPIN_T: 0.75,    // één volle draai duurt zo lang (s) zolang je één duim houdt
  SNAP: 2.2,       // na het lossen draait de slee zoveel keer sneller af tot de volgende halve draai
  GRACE: 0.08,     // zo weinig draai mag er bij de landing nog over zijn (dan telt hij toch)
  COMBO_T: 6,      // binnen zoveel seconden na de landing weer springen houdt de combo vast (ontwerp: ±4 s; de ruggen liggen hier 5 tot 7 s uit elkaar)
  GRAB_MIN: 0.25,  // korter vasthouden is geen grab
  MULT_MAX: 5,     // de combo telt hoogstens x5
};
// medailles: grens in trickpunten per rit, en hoeveel winkelpunten je er één keer voor krijgt (ontwerpcheck: 20 / 40 / 60). Geijkt met de
// kind-automaten in test/trick.mjs (20 ritten elk): een beginner haalt in de helft van zijn ritten brons, een gemiddeld kind in de helft zilver,
// een goed kind in een op vijf goud. De combo (tot x5) maakt het verschil: wie elke rug neemt, scoort veel meer.
export const MEDALS = [
  { id: 'brons', min: 5000, pts: 20 },
  { id: 'zilver', min: 12000, pts: 40 },
  { id: 'goud', min: 20000, pts: 60 },
];
export function medalOf(score) { let m = 0; for (let i = 0; i < MEDALS.length; i++) if (score >= MEDALS[i].min) m = i + 1; return m; }   // 0 = geen, 1 = brons ...

const SPIN = [0, 250, 600, 1000, 1500, 2100];
export function trickBase(halves, grab) {
  const s = SPIN[Math.min(halves, SPIN.length - 1)] + Math.max(0, halves - SPIN.length + 1) * 600;
  const g = grab >= TRICK.GRAB_MIN ? Math.round((200 + 700 * grab) / 10) * 10 : 0;
  return Math.round((s + g) * (s && g ? 1.25 : 1) / 10) * 10;   // draaien én grabben in één sprong: een kwart extra
}

export function trickReset(r) { r.tk = null; r.grab = false; r.combo = 0; r.comboT = 0; r.trickPts = 0; r.bestCombo = 0; r.tricksN = 0; r.trickLast = null; }

// Vertrek van een echte sprong (sneeuwrug, dropje of kam). Een duim die je al vasthield, telt pas als je hem eerst lost; tijdens de les (r.trickHulp, coach.js) meteen.
export function trickTakeoff(r, L, R) { r.tk = { spin: 0, dir: 0, grab: 0, ign: r.trickHulp ? 0 : (L ? 1 : 0) | (R ? 2 : 0), held: false }; r.spin = 0; r.grab = false; }

export function trickAir(r, L, R, dt) {
  const k = r.tk; if (!k) return;
  if (!L) k.ign &= ~1; if (!R) k.ign &= ~2;
  const l = L && !(k.ign & 1), rr = R && !(k.ign & 2), n = (l ? 1 : 0) + (rr ? 1 : 0);
  k.held = n > 0; r.grab = n === 2;
  if (n === 2) { if (k.grab === 0) r.ev.push('grab'); k.grab += dt; }
  else if (n === 1) {
    if (!k.dir) k.dir = l ? -1 : 1;
    const was = Math.floor(k.spin * 2); k.spin += dt / TRICK.SPIN_T; if (Math.floor(k.spin * 2) > was) r.ev.push('spin180');
  } else if (k.spin > 0) { const to = Math.ceil(k.spin * 2 - 1e-6) / 2; k.spin = Math.min(to, k.spin + dt / TRICK.SPIN_T * TRICK.SNAP); }   // losgelaten: draai af tot de volgende halve draai
  r.spin = k.spin * (k.dir || 1);
}

// Landing. Geeft true als het een crash moet worden (een duim nog vast, of de slee staat nog dwars).
export function trickLand(r) {
  const k = r.tk; r.tk = null; r.grab = false; r.spin = 0; r.comboT = 0;
  if (!k) return false;
  if (r.trickHulp) { if (k.held) { k.spin = Math.min(k.spin, 0.5); k.grab = Math.min(k.grab, 0.4); } k.held = false; k.spin = Math.round(k.spin * 2) / 2; }   // wie nog leert, valt niet omdat hij te laat loslaat; hij krijgt er wel het minste voor
  const rest = Math.ceil(k.spin * 2 - 1e-6) / 2 - k.spin;
  if (k.held || rest > TRICK.GRACE) { r.combo = 0; r.ev.push('trickfail'); return true; }
  const halves = Math.round(k.spin * 2), base = trickBase(halves, k.grab);
  if (!base) return false;   // gewoon gesprongen: de combo blijft leven, er komt niets bij
  const mult = Math.min(TRICK.MULT_MAX, 1 + (r.combo || 0)), pts = base * mult;
  r.combo = (r.combo || 0) + 1; r.bestCombo = Math.max(r.bestCombo || 0, r.combo);
  r.trickPts = (r.trickPts || 0) + pts; r.tricksN = (r.tricksN || 0) + 1;
  r.trickLast = { pts, base, mult, halves, grab: k.grab >= TRICK.GRAB_MIN ? k.grab : 0 };
  r.ev.push('trickland', 'tricknet');
  return false;
}

// op de grond: wie te lang niet springt, verliest de combo
export function trickGround(r, dt) {
  if (!r.combo) return;
  r.comboT = (r.comboT || 0) + dt;
  if (r.comboT > TRICK.COMBO_T) { r.combo = 0; r.ev.push('comboOut'); }
}

// naam van de trick voor het grote woord in beeld
export function trickName(t) {
  if (!t) return '';
  const d = t.halves ? String(t.halves * 180) : '';
  return d && t.grab ? d + ' GRAB' : d || 'GRAB';
}
