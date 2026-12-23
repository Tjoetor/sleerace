// De regels van wat de pistes van stap 8 nieuw brengen (23 dec), zonder Three.js: wat er gebeurt als je iets nieuws raakt, en de poorten naar een andere wereld.
const kant = (x) => Math.sign(x) || 1;
// Raakt een soort uit soorten8.js met een eigen gevolg. Geeft true als het afgehandeld is (je rijdt dan gewoon door).
export function raakAcht(r, o, W) {
  const q = o.dier, t = W.t || 0, geef = (boost, ev) => { r.dierS = q.soort; r.boost = Math.min(1, r.boost + boost); r.boostK = Math.max(r.boostK, 1); r.ev.push(ev); return true; };
  switch (q.raak) {
    case 'bump':   // een bumper: opzij gekaatst, en sneller dan je kwam
      if (r.stuitT > r.time) return true; r.stuitT = r.time + 0.35; r.vd = kant(r.d - o.d) * 9.5; r.v = Math.max(r.v, Math.min(r.v + 4, 43)); r.wob = 0; q.klap = t; r.bumpN = (r.bumpN || 0) + 1; return geef(0.25, 'bumper');
    case 'flip':   // een flipper langs de kant: slaat je vooruit en terug naar het midden
      if (r.flipT > r.time) return true; r.flipT = r.time + 0.8; r.vd = -q.kant * 11; r.v = Math.max(r.v, Math.min(r.v + 9, 46)); r.wob = 0; q.klap = t; r.bumpN = (r.bumpN || 0) + 1; return geef(0.5, 'flip');
    case 'goal': if (r.goalT > r.time) return true; r.goalT = r.time + 1; q.klap = t; return geef(0.6, 'goal');
    case 'spin': if (r.spinT > r.time) return true; r.spinT = r.time + 0.6; q.klap = t; return geef(0.3, 'kruis');
    case 'blij': if (r.blijT > r.time) return true; r.blijT = r.time + 1.6; q.klap = t; return geef(0.35, 'blij');
    default: return false;
  }
}
export const RAAK8 = ['bump', 'flip', 'goal', 'spin', 'blij'];   // hier wijkt de stuurautomaat niet voor uit

// Wormgat: een poort over de baan (segmentveld portaal: nummer van de wereld erachter, 0 = weer thuis). Erdoor = een duwtje en een andere wereld (portaal3d.js).
export function portaalStap(r, W, s0) {
  for (const q of W.portalen) if (s0 < q.s && r.s >= q.s) { r.boost = Math.min(1, r.boost + 0.5); r.boostK = Math.max(r.boostK, 1); r.portaal = q.k; r.portaalN = (r.portaalN || 0) + 1; r.ev.push('portaal'); }
}
// in welke wereld zit je op afstand s?
export const wereldNr = (W, s) => { let k = 0; for (const q of W.portalen || []) if (q.s <= s) k = q.k; return k; };
