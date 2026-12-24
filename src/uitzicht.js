// Een landschap van bovenaf in echt perspectief, als tekening voor horizon(D, uitzicht(...), UITZICHT) (24 dec, ronde 4). Elke pixel zoekt zijn plek op de grond op, dus percelen,
// duinen of straten lopen echt naar de einder toe. Het vel gaat één keer rond: nergens een naad en nergens twee keer hetzelfde.
//   kleur(x, z, fr, fa, u, si, co, i, j): schrijf de kleur van de grond op (x, z), in meter rond jou, als 0..255 in u. fr en fa = hoe diep en hoe breed een pixel daar is (m), en
//   (si, co) = de kijkrichting: daarmee laat je alles vervagen wat fijner is dan een pixel (zie `dek`); i en j = kolom en rij, om te onthouden wat niet elke pixel verandert
//   dingen = [[hoek, afstand, teken(g, m)], ...]: wat rechtop staat. teken() tekent in meters, met de voet op (0, 0) en omhoog = -y; m = hoeveel nevel ervoor hangt (0..1)
export const UITZICHT = { w: 4096, h: 640, laag: -0.6, hoog: 0.012, keer: 1, orde: -7.1, straal: 2300 };
const TAU = 2 * Math.PI, BEREIK = UITZICHT.hoog - UITZICHT.laag;
export const uitzicht = ({ H = 130, nevel = [226, 242, 248], ver = 3600, macht = 1, top = 0.045 }, kleur, dingen = []) => (g, w, h) => {
  const im = g.createImageData(w, h), p = im.data, u = [0, 0, 0], da = TAU / w, si = new Float32Array(w), co = new Float32Array(w), dik = (r) => 1 - Math.exp(-Math.pow(r / ver, macht));
  for (let i = 0; i < w; i++) { si[i] = Math.sin((i + 0.5) * da); co[i] = Math.cos((i + 0.5) * da); }
  for (let j = 0; j < h; j++) {
    const t = Math.min(-0.0016, UITZICHT.hoog - (j + 0.5) / h * BEREIK), r = H / -t, fr = r * r / H * BEREIK / h, fa = r * da, m = dik(r), n = 1 - m, a = nevel[0] * m, b = nevel[1] * m, c = nevel[2] * m;
    for (let i = 0, o = j * w * 4; i < w; i++, o += 4) { kleur(si[i] * r, co[i] * r, fr, fa, u, si[i], co[i], i, j); p[o] = u[0] * n + a; p[o + 1] = u[1] * n + b; p[o + 2] = u[2] * n + c; p[o + 3] = 255; }
  }
  g.putImageData(im, 0, 0);
  for (const [a, r, teken] of dingen.slice().sort((q, v) => v[1] - q[1])) { const x = ((a / TAU) % 1 + 1) % 1 * w, y = (UITZICHT.hoog + H / r) / BEREIK * h, m = dik(r); for (const dx of x < 200 ? [0, w] : x > w - 200 ? [0, -w] : [0]) { g.save(); g.translate(x + dx, y); g.scale(w / TAU / r, h / BEREIK / r); teken(g, m); g.restore(); } }
  g.globalCompositeOperation = 'destination-in'; const e = g.createLinearGradient(0, 0, 0, h); e.addColorStop(0, 'rgba(0,0,0,0)'); e.addColorStop(top, 'rgba(0,0,0,1)'); g.fillStyle = e; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'source-over';
};
// een sinus uit een tabel: tien keer zo snel als Math.sin, en voor kleuren ruim nauwkeurig genoeg (2,6 miljoen pixels per vel)
const SIN = new Float32Array(8192).map((_, i) => Math.sin((i + 0.5) / 8192 * TAU)), SK = 8192 / TAU;
export const sn = (v) => SIN[Math.floor(v * SK) & 8191];
// welke plekken [x, z, R, ...] liggen in de buurt van (x, z)? Een rooster van 64 m geeft het antwoord meteen: een lijst, of undefined
export const rooster = (plekken) => { const vak = new Array(16384); for (const p of plekken) for (let i = Math.floor((p[0] - p[2]) / 64); i <= Math.floor((p[0] + p[2]) / 64); i++) for (let j = Math.floor((p[1] - p[2]) / 64); j <= Math.floor((p[1] + p[2]) / 64); j++) { if (i < -64 || i > 63 || j < -64 || j > 63) continue; const k = (j + 64) * 128 + i + 64; (vak[k] = vak[k] || []).push(p); } return (x, z) => (x > -4096 && x < 4096 && z > -4096 && z < 4096 ? vak[(Math.floor(z / 64) + 64) * 128 + Math.floor(x / 64) + 64] : undefined); };
// hoeveel van een pixel van f meter breed bedekt is door iets van `half` meter aan elke kant, op d meter van het midden
export const dek = (d, half, f) => { const q = (half - d) / Math.max(f, 0.6) + 0.5; return (q <= 0 ? 0 : q >= 1 ? 1 : q) * (f > 2 * half ? 2 * half / f : 1); };
export const gok2 = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };
// een kleur [r, g, b] met nevel ervoor, als tekst voor canvas
export const mist = ([r, g, b], m, nevel = [226, 242, 248]) => `rgb(${r + (nevel[0] - r) * m | 0},${g + (nevel[1] - g) * m | 0},${b + (nevel[2] - b) * m | 0})`;
