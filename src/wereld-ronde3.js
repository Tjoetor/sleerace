// Gereedschap voor de tien werelden van ronde 3 (24 dec): iets groots dat uit een gat opduikt, dingen die op de rand van de piste staan, en een stuk van de baan uitkiezen.
import { langs } from './wereldhulp.js';

// de spleet onder de laatste grote sprong
export const laatsteGat = (W) => (W.gaps || []).filter((q) => (q.path || 0) === 0).pop();
// punten langs een paar stukken van de piste: stukken = [[van, tot, kanten], ...]
export const langsStukken = (D, stap, uit, stukken, om = false) => stukken.flatMap(([van, tot, kanten = [-1, 1]]) => langs(D, stap, uit, { van, tot, kanten, om }));
// een punt van de piste zelf: s = plek, d = zijwaarts, h = hoogte erboven. Geeft [x, y, z, richting]
export const punt = ({ W, F, bankY }, s, d, h = 0) => { W.main.at(s, F); return [F.x + Math.cos(F.th) * d, F.y + bankY(F, Math.max(F.wl, Math.min(F.wr, d))) + h, F.z + Math.sin(F.th) * d, F.th]; };
// een punt in het land naast de piste, op de grond: uit = meters buiten de rand (kant -1 of 1). e = afstand tot de dichtstbijzijnde piste
export const naast = ({ W, F, grond }, s, kant, uit) => { W.main.at(s, F); const d = (kant < 0 ? F.wl : F.wr) + kant * uit, x = F.x + Math.cos(F.th) * d, z = F.z + Math.sin(F.th) * d, g = grond(x, z); return [x, g.h, z, F.th, g.e]; };
// Iets groots in het gat onder een sprong (v = een spleet): het kijkt boven de schans uit zolang je ver weg bent, en duikt weg als jij komt aanvliegen.
// K = de groep (voorkant +z kijkt naar wie eraan komt); op en neer = hoogte van zijn voeten tegenover de lip van de schans
export function duiker(D, v, K, op, neer, deint = 0.3) {
  const { THREE, W, F, scene, tikken } = D, P = W.main, G = new THREE.Group(), s = (v.s0 + v.s1) / 2; P.at(v.s0 - 2, F); const lip = F.y; P.at(s, F);
  G.position.set(F.x, lip, F.z); G.rotation.y = -F.th; G.add(K); scene.add(G); K.traverse((m) => { if (m.isMesh) m.castShadow = m.receiveShadow = true; });
  const fx = Math.sin(F.th), fz = -Math.cos(F.th), X = F.x, Z = F.z; let y = op, vy = 0, vt = null; K.position.y = op;
  tikken.push((t, cam) => { const dt = vt == null ? 0 : Math.min(0.05, Math.max(0, t - vt)); vt = t; if (!cam) return; const a = (cam.x - X) * fx + (cam.z - Z) * fz, doel = a > -46 && a < 16 ? neer : op + Math.sin(t * 1.4) * deint; vy += ((doel - y) * 46 - vy * 9) * dt; y += vy * dt; K.position.y = y; K.rotation.z = Math.sin(t * 0.9) * 0.02; });
  return G;
}
