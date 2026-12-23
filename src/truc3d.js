// Een trick (trucs.js) op het beeld van een slee zetten: o = { root, sled, fig, seat }. De basisstand (helling, hangen in een bocht) staat al op o.root.
import { leeg, trucVul } from './trucs.js';
const TOER = Math.PI * 2, MIDDEN = 0.62, SLEE = 0.2;   // het draaipunt van slee en kind samen, en van de slee alleen (in het frame van de slee)
export function trucBeeld(THREE) {
  const T = leeg(), a = new THREE.Vector3(), b = new THREE.Vector3();
  return {
    vul: (id, u) => trucVul(id, u, T),
    // de hele slee draait rond haar midden, niet rond de glijders: anders zwaait het kind met zijn hoofd door de piste
    root(o) {
      const q = o.root.rotation, m = MIDDEN * o.root.scale.y; a.set(0, m, 0).applyEuler(q);
      q.y += T.y * TOER; q.x += T.x * TOER; q.z += T.z * TOER; b.set(0, m, 0).applyEuler(q); o.root.position.add(a).sub(b);
    },
    delen(o) {
      const s = o.sled, f = o.fig, seat = o.seat;
      s.rotation.set(T.sx * TOER, T.sy * TOER, T.sz * TOER); a.set(0, SLEE, 0).applyEuler(s.rotation); s.position.set(-a.x, 0.06 + SLEE - a.y, -a.z);
      f.rotation.set(T.fx * TOER, T.fy * TOER, T.fz * TOER);
      if (seat && /[XYZW]/.test(T.pose)) { f.position.set(seat.x, 0.06 + seat.y + T.op, seat.z); return; }   // deze houdingen hebben hun midden in de heupen
      if (seat) { a.copy(seat); b.copy(seat).applyEuler(f.rotation); f.position.set(a.x - b.x, 0.06 + T.op + a.y - b.y, a.z - b.z); } else f.position.set(0, 0.06 + T.op, 0);
    },
    recht(o) { o.sled.rotation.set(0, 0, 0); o.sled.position.set(0, 0.06, 0); },
    T,
  };
}
