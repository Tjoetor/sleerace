// Weer dat onderweg verandert (24 dec, stap 8 ronde 3): bliksem die de hele berg even verlicht (Onweer), en een lucht die omslaat (de zon na de storm, de as van de vulkaan).
// Wereldveld `weer`: { naar, k, flits }
//   naar   een tweede lucht, met dezelfde velden als in `lucht` (werelden.js)
//   k      (W, s, t) => 0..1: hoe ver die tweede lucht er al is
//   flits  (W, s, t) => 0..1: hoe fel het bliksemt. Hoogstens een paar keer per tien tellen, en nooit flikkerend: dat is slecht voor wie daar gevoelig voor is
// Een wereld die zelf iets wil laten meedoen, leest W.weerK en W.flitsK.
import { luchtVan } from './werelden.js';

export function weerBeeld({ THREE, W, sky, HAZE, sun, hemi, mist }) {
  const w = W.wereld && W.wereld.weer; if (!w) return null;
  const u = sky.material.uniforms, c = (h, d) => (h == null ? d.clone() : new THREE.Color(h)), L = !w.naar || W.goud || W.night ? null : w.naar, N = luchtVan(W), rustig = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches ? 0.3 : 1;
  if (u.cHor.value === HAZE) u.cHor.value = HAZE.clone();   // de horizon en de nevel zijn soms dezelfde kleur, en hier moeten ze elk hun eigen weg
  const KLEUR = [[HAZE, 'haze'], [u.cHor.value, 'hor'], [u.cMid.value, 'mid'], [u.cZen.value, 'zen'], [sun.color, 'zon'], [hemi.groundColor, 'grond']].map(([doel, naam]) => ({ doel, a: doel.clone(), b: c(L && L[naam], doel), lucht: naam !== 'zon' && naam !== 'grond' }));
  const BERG = L && L.berg ? [[u.cVer.value, 1], [u.cDicht.value, 2], [u.cBerg.value, 3], [u.cTop.value, 4]].map(([doel, i]) => ({ doel, a: doel.clone(), b: c(L.berg[i], doel) })) : [], hemiA = hemi.color.clone(), hemiB = c(L && L.hemi, hemi.color), WIT = new THREE.Color(0xdce8ff);
  const G = [['uWarm', 'warm'], ['uCloud', 'wolk']].map(([un, naam]) => ({ un, a: u[un].value, b: L && L[naam] != null ? L[naam] : u[un].value })), zonA = sun.intensity, zonB = L ? sun.intensity / (N.zonK || 1) * (L.zonK || 1) : zonA, heA = hemi.intensity, heB = L ? hemi.intensity / (N.hemiK || 1) * (L.hemiK || 1) : heA, mistB = L && L.mist ? L.mist : mist, mix = (a, b, k) => a + (b - a) * k;
  const uit = { zon: zonA, hemi: heA, hemiKleur: hemiA.clone(), mist }; let kw = 0, fw = 0;
  // geeft null als er niets veranderd is, en anders het gewone licht van dit moment
  return (s, t) => {
    const k = L ? Math.max(0, Math.min(1, w.k ? w.k(W, s, t) : 0)) : 0, f = w.flits ? Math.max(0, Math.min(1, w.flits(W, s, t))) * rustig : 0; W.weerK = k; W.flitsK = f;
    if (Math.abs(k - kw) < 1e-4 && Math.abs(f - fw) < 1e-3) return null; kw = k; fw = f;
    for (const q of KLEUR) { q.doel.copy(q.a).lerp(q.b, k); if (f > 0 && q.lucht) q.doel.lerp(WIT, f * 0.62); } for (const q of BERG) q.doel.copy(q.a).lerp(q.b, k); for (const q of G) u[q.un].value = mix(q.a, q.b, k);
    uit.zon = mix(zonA, zonB, k) * (1 + f * 1.3); uit.hemi = mix(heA, heB, k) * (1 + f * 1.9); uit.hemiKleur.copy(hemiA).lerp(hemiB, k).lerp(WIT, f * 0.6); uit.mist = mix(mist, mistB, k); return uit;
  };
}
// onweer in de verte: om de `per` tellen een flits, met een zwak naschijnsel
export function bliksems(per = 3.1, zaad = 7) { return (t) => { const i = Math.floor(t / per), g = (k) => { const v = Math.sin(i * 12.9898 + k * 78.233 + zaad) * 43758.5453; return v - Math.floor(v); }, x = t - (i + 0.1 + g(1) * 0.5) * per, a = (y, d) => (y < 0 ? 0 : y < 0.05 ? y / 0.05 : Math.exp(-(y - 0.05) * d)); return (0.65 + g(2) * 0.35) * Math.max(a(x, 6), 0.4 * a(x - 0.42, 4)); }; }
