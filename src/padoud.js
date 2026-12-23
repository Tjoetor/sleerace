// Wie al speelde voor er één pad met sterren was (23 dec 2026), verliest niets: hier staan de oude regels, en wat er volgens die regels open was, blijft open.
// Gebruikt bij het openen van het spel (main.js) en als een oude kopie van een account binnenkomt (voegsamen.js).
import { CUPS } from './beker.js';
import { PAD } from './pad.js';
// de oude regels: zes bergen waren meteen helemaal open, de andere openden elkaar met een podium in de beker, een verslagen baas of vijf sterren; de Sterrenbeker bij 24 sterren
const HEEL = ['boer', 'tover', 'woestijn', 'kermis', 'dino', 'ruimte'], KETEN = ['sneeuw', 'ijs', 'zwart', 'wereld'], NODIG = 5, STERBEKER = 24;
// lees(sleutel) -> het bewaarde object. Geeft de stand voor pad.js, of null als hier nog nooit gespeeld is
export function vanOud(lees) {
  const o = (k) => { const x = lees(k); return x && typeof x === 'object' && !Array.isArray(x) ? x : {}; };
  const [ger, r1, r2, doel, bek, baz] = ['gereden', 'records', 'records2', 'doelen', 'bekers', 'bazen'].map((k) => o('sleerace.' + k));
  if (![ger, r1, r2, doel, bek, baz].some((x) => Object.keys(x).length) && !(o('sleerace.coach').n > 0)) return null;
  const tel = (id) => (Array.isArray(doel[id]) ? doel[id].filter(Boolean).length : 0), berg = {}, pistes = (id) => CUPS.find((c) => c.id === id).pistes;
  for (const id of HEEL) berg[id] = 2;
  KETEN.forEach((id, k) => {
    const v = KETEN[k - 1]; if (!v || bek[id] != null || bek[v] != null || baz[v] > 0 || pistes(v).reduce((n, p) => n + tel(p), 0) >= NODIG || KETEN.slice(k + 1).some((x) => bek[x] != null)) berg[id] = 1;
  });
  const uit = { v: 1, oud: 1, berg, zag: PAD.filter((q) => q.modus ? q.id !== 'ster' : berg[q.id]).map((q) => q.id), mis: {} };
  if (bek.ster != null || CUPS.flatMap((c) => (c.sterren ? [] : c.pistes)).reduce((n, p) => n + tel(p), 0) >= STERBEKER) { uit.ster = 1; uit.zag.push('ster'); }
  return uit;
}
