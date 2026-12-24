// Wat er langs de rails en in de kom van free ride hangt (23 dec, pad met sterren): "ster" betekent nog maar één ding, namelijk een ster van het pad.
// Op sneeuw zijn het sneeuwvlokjes; een wereld zonder sneeuw heeft iets van zichzelf (het veld `vlok` in spullen.js): een klavertje op de boerenberg,
// een badeend in het waterpark, een planeet in de ruimte. De regels blijven overal dezelfde (sim.js, railRit): pakken = sneller.
// Elke vorm is plat en staat hier één keer, als veelhoeken in een vak van -1 tot 1. Daaruit komen het beeld op de piste (vlokVorm, met vertexkleuren)
// en het icoon in de race (vlokSvg). Een laag = [veelhoeken, kleur boven, kleur onder]; de lagen met `rand` krijgen samen één rand, zodat je ze op witte
// sneeuw én in een donkere mijn ziet hangen.
const TAU = Math.PI * 2;
const rond = (x, y, rx, ry = rx, n = 16, rz = 0) => Array.from({ length: n }, (_, i) => { const a = i * TAU / n, p = Math.cos(a) * rx, q = Math.sin(a) * ry; return [x + p * Math.cos(rz) - q * Math.sin(rz), y + p * Math.sin(rz) + q * Math.cos(rz)]; });
const staaf = (x0, y0, x1, y1, b0, b1 = b0) => { const l = Math.hypot(x1 - x0, y1 - y0), nx = (y1 - y0) / l, ny = -(x1 - x0) / l; return [[x0 + nx * b0, y0 + ny * b0], [x1 + nx * b1, y1 + ny * b1], [x1 - nx * b1, y1 - ny * b1], [x0 - nx * b0, y0 - ny * b0]]; };
const draai = (p, a, x = 0, y = 0) => p.map(([u, v]) => [x + u * Math.cos(a) - v * Math.sin(a), y + u * Math.sin(a) + v * Math.cos(a)]);
const keer = (n, f) => Array.from({ length: n }, (_, i) => f(i * TAU / n, i)).flat();
const boog = (r0, r1, a0, a1, n, x = 0, y = 0, sy = 1) => Array.from({ length: n }, (_, i) => { const p = (a, r) => [x + Math.cos(a) * r, y + Math.sin(a) * r * sy], a = a0 + (a1 - a0) * i / n, b = a0 + (a1 - a0) * (i + 1) / n; return [p(a, r0), p(a, r1), p(b, r1), p(b, r0)]; });   // een stuk ring, in vakjes
const spiraal = (x, y, r0, r1, toeren, b, n) => Array.from({ length: n }, (_, i) => { const q = (k) => { const u = k / n, a = u * toeren * TAU, r = r0 + (r1 - r0) * u; return [x + Math.cos(a) * r, y + Math.sin(a) * r]; }; return staaf(...q(i), ...q(i + 1.15), b); });

const HART = Array.from({ length: 26 }, (_, i) => { const t = i * TAU / 26; return [-16 * Math.sin(t) ** 3 / 17.5, (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t) + 2.4) / 17.5]; });
const BLAADJE = [rond(-0.2, 0.62, 0.27, 0.27, 12), rond(0.2, 0.62, 0.27, 0.27, 12), [[0, 0], [0.46, 0.55], [0, 0.78], [-0.46, 0.55]]];
// een zijde van een puzzelstuk, langs +x met buiten = -y: een knop naar buiten (uit = 1) of een hap naar binnen (uit = -1)
const KNOP = (uit) => Array.from({ length: 11 }, (_, i) => { const a = (122 + i * 29.6) * Math.PI / 180; return [Math.cos(a) * 0.21, uit * (Math.sin(a) * 0.21 - 0.17)]; });
const PUZZEL = [-1, 1, 1, -1].flatMap((uit, i) => draai([[-0.62, -0.62], ...KNOP(uit).map(([x, y]) => [x, y - 0.62])], i * Math.PI / 2));

// naam: { rand: kleur van de rand, gloed: kleur van de gloed erachter, vonk: [licht, donker] als je hem pakt, lagen }
export const VLOKKEN = {
  vlok: { rand: 0x1b74e4, gloed: 0x7fd0ff, vonk: [0xeafcff, 0x3fb0ff], lagen: [
    { rand: 1, kl: [0xffffff, 0xcdeeff], v: [...keer(3, (a) => [draai(staaf(0, -0.98, 0, 0.98, 0.105), a / 2)]), ...keer(6, (a) => [-1, 1].map((k) => draai(staaf(0, 0.42, k * 0.34, 0.76, 0.088), a))), rond(0, 0, 0.27, 0.27, 6)] },
    { kl: [0x6cc8ff, 0x3a9cf4], v: [rond(0, 0, 0.13, 0.13, 6)] }] },
  klaver: { rand: 0x0b5a20, gloed: 0xa8f070, vonk: [0xc8ff8a, 0x2fae2a], lagen: [
    { rand: 1, kl: [0x2f9a2a, 0x1f7a22], v: [staaf(0.02, -0.1, 0.16, -0.72, 0.07), staaf(0.15, -0.66, 0.4, -1.0, 0.075, 0.09)] },
    { rand: 1, kl: [0x8dea48, 0x2fae2a], v: keer(4, (a) => BLAADJE.map((p) => draai(p, a + Math.PI / 4))) },
    { kl: [0xd6ff9a, 0x9aea5a], v: keer(4, (a) => [draai(staaf(0, 0.14, 0, 0.6, 0.05, 0.02), a + Math.PI / 4)]) }] },
  zon: { rand: 0xd24a08, gloed: 0xffd24a, vonk: [0xfff0a0, 0xff8a14], lagen: [
    { rand: 1, kl: [0xffd23a, 0xff9216], v: [...keer(8, (a) => [draai([[-0.23, 0.6], [0.23, 0.6], [0, 1.02]], a)]), rond(0, 0, 0.64, 0.64, 20)] },
    { kl: [0xfff08a, 0xffcf3a], v: [rond(0, 0, 0.52, 0.52, 20)] },
    { kl: [0x7a2a08, 0x7a2a08], v: [rond(-0.19, 0.1, 0.07, 0.1, 8), rond(0.19, 0.1, 0.07, 0.1, 8), ...boog(0.2, 0.28, Math.PI * 1.15, Math.PI * 1.85, 6)] }] },
  poot: { rand: 0x5a240c, gloed: 0xffb45a, vonk: [0xffdc9a, 0xe06a1e], lagen: [
    { rand: 1, kl: [0xffbe5c, 0xf07a24], v: [rond(0, -0.38, 0.56, 0.44, 18), rond(-0.7, 0.12, 0.2, 0.27, 12, 0.35), rond(0.7, 0.12, 0.2, 0.27, 12, -0.35), rond(-0.27, 0.56, 0.22, 0.3, 12, 0.12), rond(0.27, 0.56, 0.22, 0.3, 12, -0.12)] },
    { kl: [0xffe2a8, 0xffc06a], v: [rond(-0.14, -0.26, 0.2, 0.13, 10, 0.5)] }] },
  lolly: { rand: 0xa3102e, gloed: 0xff9ac0, vonk: [0xffffff, 0xff3f6a], lagen: [
    { rand: 1, kl: [0xffffff, 0xe6d2c0], v: [staaf(0, -0.3, 0, -1.02, 0.08)] },
    { rand: 1, kl: [0xff4a68, 0xe5253f], v: [rond(0, 0.3, 0.7, 0.7, 24)] },
    { kl: [0xffffff, 0xffe4ea], v: keer(5, (a) => { const p = (r, w) => [Math.cos(a + w) * r, Math.sin(a + w) * r + 0.3], h = TAU / 10; return [[p(0.03, 0), p(0.36, 0.55), p(0.36, 0.55 + h)], [p(0.36, 0.55), p(0.62, 1.05), p(0.62, 1.05 + h * 0.98), p(0.36, 0.55 + h)]]; }) }] },
  bliksem: { rand: 0x5a14c8, gloed: 0xffe65a, vonk: [0xfffbd0, 0xb05aff], lagen: [
    { rand: 1, kl: [0xfff66a, 0xffb41a], v: [[[0.34, 1.02], [-0.58, -0.12], [-0.06, -0.12], [-0.34, -1.02], [0.58, 0.2], [0.07, 0.2]]] },
    { kl: [0xffffff, 0xfff4b0], v: [[[0.16, 0.7], [-0.26, 0.06], [-0.1, 0.06]]] }] },
  bloem: { rand: 0x8a0c50, gloed: 0xff8ac8, vonk: [0xffd0ea, 0xf02a8a], lagen: [
    { rand: 1, kl: [0xff86c6, 0xf02a8a], v: keer(5, (a) => [draai(rond(0, 0.58, 0.36, 0.42, 14), a)]) },
    { kl: [0xffc4e4, 0xff74b8], v: keer(5, (a) => [draai([[-0.09, 0.26], [0.09, 0.26], [0, 0.8]], a)]) },
    { kl: [0xfff08a, 0xffc21a], v: [rond(0, 0, 0.27, 0.27, 14)] }] },
  schelp: { rand: 0xffffff, gloed: 0xffe2a8, vonk: [0xfff4d8, 0xd89a4a], lagen: [
    { rand: 1, kl: [0xffe4ae, 0xe0a258], v: [rond(0.08, 0.1, 0.78, 0.78, 26), [[-0.7, 0.14], [-0.98, -0.78], [-0.28, -0.88], [0.1, -0.66]]] },
    { kl: [0xa8602a, 0x7a3f16], v: spiraal(0.08, 0.1, 0.62, 0.06, -2.1, 0.055, 30) },
    { kl: [0xc88848, 0xa8622a], v: [staaf(-0.86, -0.3, -0.4, -0.32, 0.035), staaf(-0.88, -0.56, -0.32, -0.58, 0.035)] }] },
  planeet: { rand: 0xffffff, gloed: 0xffa8e0, vonk: [0xfff0c0, 0xff5aa0], lagen: [
    { rand: 1, kl: [0xffe27a, 0xffb03a], v: boog(0.8, 1.1, 0, TAU, 30, 0, 0, 0.36).map((p) => draai(p, 0.35)) },
    { rand: 1, kl: [0xff9a4a, 0xe03a94], v: [rond(0, 0, 0.62, 0.62, 24)] },
    { kl: [0xffc88a, 0xff7ac0], v: [draai(staaf(-0.5, 0.26, 0.5, 0.26, 0.06), 0.35), rond(-0.2, 0.34, 0.12, 0.08, 10, 0.4)] },
    { kl: [0xffe27a, 0xffb03a], v: boog(0.8, 1.1, Math.PI * 1.02, Math.PI * 1.98, 16, 0, 0, 0.36).map((p) => draai(p, 0.35)) }] },
  aarde: { rand: 0xffffff, gloed: 0x8ad4ff, vonk: [0xe0f8ff, 0x3fa0ff], lagen: [
    { rand: 1, kl: [0x58c4ff, 0x1c66dc], v: [rond(0, 0, 0.9, 0.9, 26)] },
    { kl: [0x8af05a, 0x2fae4a], v: [[[-0.72, 0.36], [-0.36, 0.76], [0.02, 0.8], [0.1, 0.52], [-0.18, 0.3], [-0.24, 0.02], [-0.5, 0.06]], [[-0.24, -0.1], [0.12, -0.16], [0.18, -0.42], [-0.06, -0.8], [-0.2, -0.5]], [[0.36, 0.56], [0.66, 0.44], [0.8, 0.06], [0.56, -0.3], [0.36, -0.06], [0.24, 0.24]]] },
    { kl: [0xffffff, 0xffffff], v: [rond(0.24, 0.02, 0.24, 0.07, 10), rond(-0.44, -0.28, 0.2, 0.06, 10)] }] },
  snoepje: { rand: 0x075264, gloed: 0x8af0ea, vonk: [0xe0fffa, 0x14b8c0], lagen: [
    { rand: 1, kl: [0xeafffc, 0x9aeae4], v: [-1, 1].map((k) => draai([[0.36 * k, 0.12], [0.36 * k, -0.12], [0.98 * k, -0.46], [0.84 * k, 0], [0.98 * k, 0.46]], 0.42)) },
    { rand: 1, kl: [0x4ae8da, 0x12a6b8], v: [rond(0, 0, 0.52, 0.52, 22)] },
    { kl: [0xffffff, 0xd8fffa], v: [-0.27, 0.06, 0.36].map((x) => draai([[x - 0.1, -Math.sqrt(0.25 - x * x) * 0.96], [x + 0.08, -Math.sqrt(0.25 - x * x) * 0.9], [x + 0.02, Math.sqrt(0.25 - x * x) * 0.9], [x - 0.14, Math.sqrt(0.25 - x * x) * 0.96]], 0.42)) }] },
  geest: { rand: 0x7a34f0, gloed: 0xc8a8ff, vonk: [0xffffff, 0xa06aff], lagen: [
    { rand: 1, kl: [0xffffff, 0xd2c4ff], v: [rond(0, 0.28, 0.62, 0.66, 22), [[-0.62, 0.28], [-0.7, -0.7], [0.7, -0.7], [0.62, 0.28]], rond(-0.47, -0.72, 0.23, 0.23, 12), rond(0, -0.74, 0.24, 0.24, 12), rond(0.47, -0.72, 0.23, 0.23, 12)] },
    { kl: [0x2a1650, 0x2a1650], v: [rond(-0.22, 0.34, 0.11, 0.17, 12), rond(0.22, 0.34, 0.11, 0.17, 12), rond(0, -0.04, 0.1, 0.13, 10)] },
    { kl: [0xffa0c8, 0xffa0c8], v: [rond(-0.42, 0.1, 0.09, 0.06, 8), rond(0.42, 0.1, 0.09, 0.06, 8)] }] },
  puzzel: { rand: 0xffffff, gloed: 0x9ad4ff, vonk: [0xe0f2ff, 0x2f8af0], lagen: [
    { rand: 1, kl: [0x5cc4ff, 0x1c6ae8], v: [draai(PUZZEL, -0.2, -0.08, -0.08)] },
    { kl: [0xb8e6ff, 0x8accff], v: [draai(staaf(-0.44, 0.44, -0.2, 0.44, 0.06), -0.2, -0.08, -0.08)] }] },
  regenboog: { rand: 0xffffff, gloed: 0xffffff, vonk: [0xfff2a0, 0xff5aa8], lagen: [
    ...[[0xff4a5a, 0.8, 1.0], [0xffa42a, 0.63, 0.8], [0x5ad84a, 0.46, 0.63], [0x3aa0ff, 0.3, 0.46]].map(([k, a, b]) => ({ rand: 1, kl: [k, k], v: boog(a, b, 0, Math.PI, 14, 0, -0.42) })),
    { rand: 1, kl: [0xffffff, 0xd6e6ff], v: [-0.66, 0.66].flatMap((x) => [rond(x - 0.2, -0.5, 0.2, 0.2, 12), rond(x + 0.02, -0.4, 0.26, 0.26, 14), rond(x + 0.24, -0.5, 0.18, 0.18, 12), [[x - 0.2, -0.7], [x + 0.24, -0.68], [x + 0.24, -0.4], [x - 0.2, -0.4]]]) }] },
  hart: { rand: 0xffffff, gloed: 0xff9ad8, vonk: [0xffe0f4, 0xff3a9a], lagen: [
    { rand: 1, kl: [0xff7ac8, 0xe8247c], v: [HART] },
    { kl: [0xffd8f0, 0xffb0dc], v: [rond(-0.42, 0.44, 0.2, 0.12, 12, 0.7)] }] },
  houweel: { rand: 0xffe08a, gloed: 0xffc86a, vonk: [0xffffff, 0xffb01e], lagen: [
    { rand: 1, kl: [0xd88a42, 0x8a4a1c], v: [staaf(-0.62, -0.86, 0.36, 0.46, 0.11)] },
    { rand: 1, kl: [0xf2f8ff, 0x7f9cc4], v: Array.from({ length: 10 }, (_, i) => { const q = (k) => { const u = k / 5 - 1, a = 0.64 * Math.PI / 2 * u; return [Math.sin(a) * 1.02, Math.cos(a) * 1.02 - 0.44, 0.2 * (1 - Math.abs(u) ** 1.6) + 0.02]; }, [x0, y0, b0] = q(i), [x1, y1, b1] = q(i + 1); return draai(staaf(x0, y0, x1, y1, b0, b1), -0.64, 0.02, 0.02); }) }] },
  vlam: { rand: 0x8a1004, gloed: 0xff9a3a, vonk: [0xfff0a0, 0xff4a10], lagen: [
    { rand: 1, kl: [0xffb42a, 0xff3f12], v: [[[0.02, -0.96], [0.42, -0.86], [0.68, -0.52], [0.68, -0.08], [0.46, 0.3], [0.42, 0.02], [0.28, 0.5], [0.0, 1.02], [-0.04, 0.6], [-0.26, 0.26], [-0.34, 0.5], [-0.6, 0.14], [-0.7, -0.3], [-0.6, -0.66], [-0.34, -0.9]]] },
    { kl: [0xfff6a0, 0xffd02a], v: [[[0.02, -0.82], [0.3, -0.68], [0.38, -0.36], [0.2, -0.06], [0.06, 0.24], [-0.08, -0.06], [-0.3, -0.26], [-0.34, -0.56], [-0.18, -0.76]]] }] },
  // Vuurwerk: een klok die bijna twaalf slaat. Bijenkorf: een vol honingraatje. Ridderkasteel: een gouden sleutel
  klok: { rand: 0x6a1fb8, gloed: 0xffd0f4, vonk: [0xfff6c0, 0xff5ac0], lagen: [
    { rand: 1, kl: [0xffe06a, 0xffa81a], v: [rond(0, -0.06, 0.82, 0.82, 26), rond(-0.5, 0.74, 0.25, 0.2, 12, 0.7), rond(0.5, 0.74, 0.25, 0.2, 12, -0.7), staaf(-0.42, -0.68, -0.6, -1.0, 0.1), staaf(0.42, -0.68, 0.6, -1.0, 0.1)] },
    { kl: [0xffffff, 0xffeedd], v: [rond(0, -0.06, 0.62, 0.62, 26)] },
    { kl: [0x5a1fa8, 0x5a1fa8], v: [staaf(0, -0.1, 0, 0.42, 0.065), staaf(0.02, -0.06, -0.2, 0.26, 0.085), rond(0, -0.06, 0.1, 0.1, 10)] }] },
  raat: { rand: 0x9a4a04, gloed: 0xffdc6a, vonk: [0xfff4b0, 0xffa81a], lagen: [
    { rand: 1, kl: [0xffd84a, 0xf59a12], v: [rond(0, 0, 0.94, 0.94, 6, Math.PI / 2)] },
    { kl: [0xb86408, 0xd07a0a], v: [rond(0, 0, 0.66, 0.66, 6, Math.PI / 2)] },
    { kl: [0xffb42a, 0xff9a12], v: [[[-0.571, 0.1], [-0.2, 0.2], [0.2, 0.04], [0.571, 0.14], [0.571, -0.33], [0, -0.66], [-0.571, -0.33]]] },
    { kl: [0xfff6cc, 0xffe89a], v: [rond(-0.2, 0.0, 0.16, 0.06, 10, 0.15)] }] },
  sleutel: { rand: 0x7a2a10, gloed: 0xffdf8a, vonk: [0xfff4c0, 0xffb01e], lagen: [
    { rand: 1, kl: [0xffe87a, 0xf0a01a], v: [...boog(0.2, 0.46, 0, TAU, 18, 0, 0.52), staaf(0, 0.1, 0, -0.98, 0.12), staaf(0.06, -0.86, 0.5, -0.86, 0.11), staaf(0.06, -0.5, 0.4, -0.5, 0.1), rond(0, 1.0, 0.13, 0.13, 10), rond(-0.5, 0.52, 0.13, 0.13, 10), rond(0.5, 0.52, 0.13, 0.13, 10)] },
    { kl: [0xfffbd8, 0xffe89a], v: boog(0.28, 0.35, 1.9, 3.3, 6, 0, 0.52) }] },
  // Arendsnest: een veer. Loch Ness: een distel. Kikkermoeras: een libel. Robotfabriek: een tandwiel
  veder: { rand: 0x5a2f14, gloed: 0xffe2b0, vonk: [0xffffff, 0xd89a5a], lagen: [
    { rand: 1, kl: [0xffffff, 0xf0dcc0], v: [[[0.62, 0.98], [0.2, 0.86], [-0.2, 0.52], [-0.48, 0.06], [-0.56, -0.42], [-0.2, -0.5], [0.16, -0.3], [0.5, 0.1], [0.7, 0.56]], staaf(-0.36, -0.4, -0.66, -1.0, 0.07, 0.04)] },
    { kl: [0x9a5a2a, 0x7a3f18], v: [[[0.62, 0.98], [0.2, 0.86], [-0.02, 0.68], [0.36, 0.44], [0.66, 0.36], [0.7, 0.56]]] },
    { kl: [0xc88a4a, 0xa8682e], v: [staaf(0.5, 0.78, -0.42, -0.5, 0.035, 0.06), staaf(-0.44, -0.12, -0.24, -0.2, 0.03), staaf(0.12, -0.12, -0.12, -0.1, 0.03), staaf(-0.24, 0.3, 0.04, 0.12, 0.03), staaf(0.4, 0.2, 0.1, 0.16, 0.03)] }] },
  distel: { rand: 0x4a1a6a, gloed: 0xe0a0ff, vonk: [0xf4d0ff, 0xb04af0], lagen: [
    { rand: 1, kl: [0x5cb84a, 0x2f7a30], v: [staaf(0, -0.4, 0, -1.02, 0.08), [[0, -0.72], [0.62, -0.5], [0.36, -0.86]], [[0, -0.86], [-0.62, -0.66], [-0.34, -0.98]]] },
    { rand: 1, kl: [0xe07aff, 0x9a3ae0], v: Array.from({ length: 7 }, (_, i) => { const a = (i - 3) * 0.3, c = Math.cos(a), s = Math.sin(a); return [[s * 0.1 - c * 0.13, 0.02 + s * 0.1], [s * 1.02 - c * 0.07, c * 1.02], [s * 1.02 + c * 0.07, c * 1.02], [s * 0.1 + c * 0.13, 0.02 - s * 0.1]]; }) },
    { rand: 1, kl: [0x8ad85a, 0x3f9a3a], v: [rond(0, -0.16, 0.46, 0.38, 18)] },
    { kl: [0x2f7a30, 0x2a6a2c], v: [staaf(-0.3, 0.04, 0.1, -0.44, 0.035), staaf(0.3, 0.04, -0.1, -0.44, 0.035), staaf(-0.08, 0.16, 0.34, -0.28, 0.035), staaf(0.08, 0.16, -0.34, -0.28, 0.035)] }] },
  libel: { rand: 0x0a4a4a, gloed: 0x9affd8, vonk: [0xe0fff0, 0x2ad8a8], lagen: [
    { rand: 1, kl: [0xe8fffa, 0x9aeedd], v: [rond(-0.56, 0.42, 0.46, 0.17, 16, -0.3), rond(0.56, 0.42, 0.46, 0.17, 16, 0.3), rond(-0.5, 0.04, 0.42, 0.15, 16, 0.22), rond(0.5, 0.04, 0.42, 0.15, 16, -0.22)] },
    { rand: 1, kl: [0x3ae0a0, 0x0f9a8a], v: [rond(0, 0.62, 0.22, 0.2, 14), rond(0, 0.24, 0.16, 0.28, 14), staaf(0, 0.1, 0, -1.02, 0.1, 0.05)] },
    { kl: [0xffffff, 0xffffff], v: [rond(-0.11, 0.68, 0.075, 0.075, 8), rond(0.11, 0.68, 0.075, 0.075, 8)] },
    { kl: [0x0a5a5a, 0x0a5a5a], v: [staaf(-0.09, -0.2, 0.09, -0.2, 0.03), staaf(-0.08, -0.45, 0.08, -0.45, 0.03), staaf(-0.07, -0.7, 0.07, -0.7, 0.03)] }] },
  tandwiel: { rand: 0x7a3408, gloed: 0xffd08a, vonk: [0xfff4c0, 0xff9a2a], lagen: [
    { rand: 1, kl: [0xffd24a, 0xf08a1a], v: [...keer(8, (a) => [draai([[-0.2, 0.62], [0.2, 0.62], [0.14, 1.0], [-0.14, 1.0]], a)]), ...boog(0.3, 0.76, 0, TAU, 24)] },
    { kl: [0xfff2a8, 0xffc24a], v: boog(0.5, 0.62, 0, TAU, 24) },
    { kl: [0xfffbe0, 0xffe89a], v: boog(0.64, 0.7, 1.9, 3.2, 6) }] },
  // Paardenren: een wortel. Reuzenkeuken: twee kersen. Bazaar: een lantaarntje
  wortel: { rand: 0x8a3408, gloed: 0xffc27a, vonk: [0xffe0a8, 0xff7a1a], lagen: [
    { rand: 1, kl: [0x7ad84a, 0x3f9a2a], v: [rond(0.34, 0.78, 0.13, 0.3, 12, -0.2), rond(0.62, 0.66, 0.13, 0.32, 12, -0.8), rond(0.74, 0.36, 0.12, 0.27, 12, -1.4)] },
    { rand: 1, kl: [0xffa032, 0xf0660e], v: [[[0.12, 0.56], [0.3, 0.54], [0.46, 0.42], [0.52, 0.22], [0.42, 0.02], [0.1, -0.36], [-0.34, -0.74], [-0.86, -1.0], [-0.72, -0.62], [-0.4, -0.06], [-0.08, 0.38]]] },
    { kl: [0xffd08a, 0xffb45a], v: [staaf(0.06, 0.3, 0.24, 0.14, 0.04), staaf(-0.2, 0.02, 0.02, -0.16, 0.04), staaf(-0.42, -0.34, -0.26, -0.46, 0.035)] }] },
  kers: { rand: 0x7a0a1c, gloed: 0xff9aa8, vonk: [0xffd0d8, 0xff2a4a], lagen: [
    { rand: 1, kl: [0x5cb83a, 0x3f8a2a], v: [...boog(0.92, 1.04, 2.3, 3.0, 7, 0.52, 0.1), ...boog(0.98, 1.1, 0.3, 0.95, 7, -0.72, 0.02), [[-0.16, 0.86], [0.1, 1.02], [0.52, 1.0], [0.8, 0.76], [0.46, 0.68], [0.1, 0.72]]] },
    { rand: 1, kl: [0xff4a5c, 0xd8122e], v: [rond(-0.44, -0.44, 0.46, 0.44, 20), rond(0.5, -0.28, 0.43, 0.41, 20)] },
    { kl: [0xffc8ce, 0xffa0ac], v: [rond(-0.58, -0.28, 0.13, 0.08, 10, 0.6), rond(0.36, -0.13, 0.12, 0.075, 10, 0.6)] }] },
  // Onweer: een gloeilamp. Circus: een tentje. Parijs: de toren. Uitbarsting: het spoor van een dino. Neonstad: de aan-knop
  gloeilamp: { rand: 0x5a3a08, gloed: 0xffe27a, vonk: [0xfff8c8, 0xffb42a], lagen: [
    { rand: 1, kl: [0xfff8c0, 0xffc42a], v: [rond(0, 0.3, 0.62, 0.62, 22), [[-0.42, -0.12], [0.42, -0.12], [0.27, -0.46], [-0.27, -0.46]]] },
    { rand: 1, kl: [0xc8d2e4, 0x7a88a4], v: [[[-0.27, -0.48], [0.27, -0.48], [0.27, -0.82], [0.14, -0.96], [-0.14, -0.96], [-0.27, -0.82]]] },
    { kl: [0x4a566e, 0x4a566e], v: [staaf(-0.27, -0.6, 0.27, -0.6, 0.035), staaf(-0.27, -0.75, 0.27, -0.75, 0.035)] },
    { kl: [0xff8a1a, 0xf0560a], v: [[[0.12, 0.66], [-0.26, 0.22], [-0.03, 0.22], [-0.14, -0.2], [0.27, 0.36], [0.04, 0.36]]] },
    { kl: [0xffffff, 0xffffff], v: [rond(-0.32, 0.55, 0.09, 0.17, 10, -0.6)] }] },
  tent: { rand: 0x7a0c18, gloed: 0xff9a8a, vonk: [0xffe0b0, 0xe5283a], lagen: [
    { rand: 1, kl: [0xff4a52, 0xd01c2a], v: [[[0, 0.66], [0.36, 0.3], [0.94, 0.06], [0.94, -0.1], [-0.94, -0.1], [-0.94, 0.06], [-0.36, 0.3]], [[-0.78, -0.08], [0.78, -0.08], [0.78, -0.86], [-0.78, -0.86]], staaf(0, 0.6, 0, 0.98, 0.04), [[0.02, 0.98], [0.42, 0.84], [0.02, 0.7]]] },
    { kl: [0xffffff, 0xffe8d0], v: [[[0, 0.62], [-0.14, 0.28], [-0.34, -0.09], [-0.66, -0.09], [-0.34, 0.29]], [[0, 0.62], [0.14, 0.28], [0.34, -0.09], [0.66, -0.09], [0.34, 0.29]], [[-0.56, -0.12], [-0.34, -0.12], [-0.34, -0.84], [-0.56, -0.84]], [[0.34, -0.12], [0.56, -0.12], [0.56, -0.84], [0.34, -0.84]]] },
    { kl: [0xffd23a, 0xffa81a], v: [staaf(-0.94, -0.08, 0.94, -0.08, 0.05), [[0.03, 0.94], [0.36, 0.84], [0.03, 0.74]]] },
    { kl: [0x5a0a14, 0x3a0610], v: [[[0, -0.2], [0.18, -0.52], [0.24, -0.86], [-0.24, -0.86], [-0.18, -0.52]]] }] },
  toren: { rand: 0x5a2c10, gloed: 0xffd08a, vonk: [0xfff0c0, 0xd8842a], lagen: [
    { rand: 1, kl: [0xffdc94, 0xc8762c], v: [staaf(0, 0.6, 0, 1.0, 0.05, 0.025), staaf(0, -0.08, 0, 0.62, 0.2, 0.07), [[-0.12, 0.42], [0.12, 0.42], [0.12, 0.3], [-0.12, 0.3]], [[-0.36, 0.02], [0.36, 0.02], [0.4, -0.14], [-0.4, -0.14]], ...[-1, 1].flatMap((k) => [staaf(k * 0.24, -0.1, k * 0.42, -0.52, 0.12, 0.13), staaf(k * 0.41, -0.48, k * 0.7, -0.94, 0.13, 0.17), [[k * 0.52, -0.98], [k * 0.96, -0.98], [k * 0.96, -0.86], [k * 0.52, -0.86]]])] },
    { rand: 1, kl: [0xe8a452, 0xc8762c], v: boog(0.28, 0.4, 0.12, Math.PI - 0.12, 9, 0, -0.62) },
    { kl: [0x8a4a1a, 0x8a4a1a], v: [staaf(-0.34, -0.06, 0.34, -0.06, 0.028), staaf(-0.1, 0.36, 0.1, 0.36, 0.024), staaf(-0.11, 0.0, 0.08, 0.28, 0.022), staaf(0.11, 0.0, -0.08, 0.28, 0.022)] }] },
  klauw: { rand: 0x6a1c06, gloed: 0xffb45a, vonk: [0xffe4a0, 0xff6a1a], lagen: [
    { rand: 1, kl: [0xffc24a, 0xf0641c], v: [rond(0, -0.42, 0.36, 0.4, 16), ...[-0.62, 0, 0.62].flatMap((a) => [draai([[-0.17, 0.02], [0.17, 0.02], [0.2, 0.62], [0.1, 0.86], [-0.1, 0.86], [-0.2, 0.62]], -a, 0, -0.32)])] },
    { rand: 1, kl: [0xffffff, 0xffe8c0], v: [-0.62, 0, 0.62].map((a) => draai([[-0.115, 0.86], [0.115, 0.86], [0, 1.24]], -a, 0, -0.32)) },
    { kl: [0xc8420e, 0xa82c08], v: [rond(0, -0.44, 0.2, 0.22, 12), ...[-0.62, 0, 0.62].map((a) => draai(rond(0, 0.62, 0.085, 0.16, 10), -a, 0, -0.32))] }] },
  schakel: { rand: 0x12084a, gloed: 0x4af0ff, vonk: [0xd8fdff, 0xff3ad0], lagen: [
    { rand: 1, kl: [0x5af4ff, 0xff3ad0], v: boog(0.52, 0.86, Math.PI * 0.68, Math.PI * 2.32, 20, 0, -0.08) },
    { rand: 1, kl: [0x5af4ff, 0x5af4ff], v: [staaf(0, 0.0, 0, 0.92, 0.17)] },
    { kl: [0xffffff, 0xffd8f6], v: [...boog(0.65, 0.73, Math.PI * 0.68, Math.PI * 2.32, 20, 0, -0.08), staaf(0, 0.06, 0, 0.86, 0.05)] }] },
  lantaarn: { rand: 0x6a2f0a, gloed: 0xffcf7a, vonk: [0xfff2b8, 0xff8a2a], lagen: [
    { rand: 1, kl: [0xffd85a, 0xe8961a], v: [...boog(0.1, 0.19, 0, TAU, 14, 0, 0.88), [[-0.14, 0.72], [0.14, 0.72], [0.5, 0.34], [-0.5, 0.34]], [[-0.58, 0.36], [0.58, 0.36], [0.6, 0.22], [-0.6, 0.22]], [[-0.56, 0.24], [0.56, 0.24], [0.62, -0.1], [0.42, -0.6], [-0.42, -0.6], [-0.62, -0.1]], [[-0.46, -0.58], [0.46, -0.58], [0.34, -0.78], [-0.34, -0.78]], rond(0, -0.9, 0.13, 0.12, 10)] },
    { kl: [0x3ae0d0, 0x0f9aa8], v: [[[-0.44, 0.14], [-0.22, 0.14], [-0.22, -0.5], [-0.34, -0.5], [-0.5, -0.1]], [[0.44, 0.14], [0.22, 0.14], [0.22, -0.5], [0.34, -0.5], [0.5, -0.1]]] },
    { kl: [0xfffbe0, 0xffb84a], v: [[[-0.14, 0.0], [0, 0.14], [0.14, 0.0], [0.14, -0.5], [-0.14, -0.5]]] }] },
  // Molens: een tulp. Draak: een vleugel. Wonderlamp: een lampje
  tulp: { rand: 0x7a0c2a, gloed: 0xff9ab0, vonk: [0xffd8e0, 0xff3a5a], lagen: [
    { rand: 1, kl: [0x6ad04a, 0x2f8a2a], v: [staaf(0, 0.0, 0, -1.02, 0.075), [[0.0, -1.0], [0.3, -0.72], [0.6, -0.12], [0.24, -0.4], [0.02, -0.72]], [[0.0, -1.0], [-0.26, -0.78], [-0.58, -0.3], [-0.24, -0.5], [-0.02, -0.76]]] },
    { rand: 1, kl: [0xff6a7c, 0xe01a3c], v: [[[-0.56, 0.98], [-0.6, 0.48], [-0.46, 0.12], [-0.2, -0.08], [0.2, -0.08], [0.46, 0.12], [0.6, 0.48], [0.56, 0.98], [0.26, 0.7], [0, 1.04], [-0.26, 0.7]]] },
    { kl: [0xffb8c0, 0xff5a70], v: [[[0, 0.94], [0.25, 0.58], [0.24, 0.24], [0, 0.0], [-0.24, 0.24], [-0.25, 0.58]]] }] },
  vlerk: { rand: 0x0a3a3a, gloed: 0x8affd0, vonk: [0xe0fff0, 0xff8a2a], lagen: [
    { rand: 1, kl: [0xffb43a, 0xf0561a], v: [[[-0.92, -0.86], [-0.76, 0.06], [-0.4, 0.86], [0.3, 0.88], [0.98, 0.56], [0.68, 0.22], [0.92, -0.28], [0.46, -0.34], [0.42, -0.92], [0.0, -0.56], [-0.42, -0.66]]] },
    { kl: [0x14a088, 0x0c7a6c], v: [staaf(-0.38, 0.78, 0.9, 0.56, 0.085, 0.03), staaf(-0.38, 0.76, 0.84, -0.24, 0.085, 0.03), staaf(-0.38, 0.74, 0.4, -0.84, 0.085, 0.03), staaf(-0.38, 0.78, -0.88, -0.8, 0.11, 0.08), rond(-0.38, 0.76, 0.13, 0.13, 10)] }] },
  lamp: { rand: 0x4a1a9a, gloed: 0xffd87a, vonk: [0xfff4c0, 0xa85cff], lagen: [
    { rand: 1, kl: [0xffe064, 0xe8901a], v: [rond(-0.08, -0.24, 0.6, 0.36, 22), [[0.24, -0.06], [0.5, 0.02], [0.78, 0.28], [1.02, 0.34], [0.92, 0.04], [0.62, -0.34], [0.2, -0.5]], [[-0.34, -0.84], [0.2, -0.84], [0.06, -0.5], [-0.2, -0.5]], [[-0.42, 0.06], [0.26, 0.06], [0.12, 0.28], [-0.08, 0.42], [-0.28, 0.28]], rond(-0.08, 0.48, 0.1, 0.1, 10), ...boog(0.17, 0.3, 0.35, Math.PI * 2 - 0.35, 12, -0.74, -0.16)] },
    { rand: 1, kl: [0xe0b0ff, 0xa85cff], v: [rond(0.8, 0.62, 0.15, 0.13, 12), rond(0.56, 0.86, 0.19, 0.16, 12)] },
    { kl: [0xc8700e, 0xb05a0a], v: [staaf(-0.42, 0.04, 0.26, 0.04, 0.04), staaf(-0.28, -0.5, 0.12, -0.5, 0.035)] },
    { kl: [0xfffbe0, 0xffeaa0], v: [rond(-0.36, -0.12, 0.14, 0.08, 10, 0.5)] }] },
  // Steengroeve: een schep. Popcorn: een 3D-bril. Chinese Muur: een waaier. Reuzenspin: een lichtgevende paddenstoel. Komeet: een komeetje
  schep: { rand: 0x5a2c08, gloed: 0xffd87a, vonk: [0xfff4c8, 0xffa81a], lagen: [
    { rand: 1, kl: [0xe8a04a, 0xb8682a], v: [staaf(-0.56, 0.72, 0.14, -0.2, 0.095), staaf(-0.84, 0.64, -0.36, 1.0, 0.1), staaf(-0.7, 0.62, -0.5, 0.44, 0.06), staaf(-0.44, 0.82, -0.34, 0.6, 0.06)] },
    { rand: 1, kl: [0xf4f8ff, 0x8ea6cc], v: [draai([[-0.4, 0.3], [-0.16, 0.38], [0.16, 0.38], [0.4, 0.3], [0.43, -0.2], [0.24, -0.6], [0, -0.82], [-0.24, -0.6], [-0.43, -0.2]], 0.65, 0.42, -0.4)] },
    { kl: [0x7088b4, 0x5a72a0], v: [draai(staaf(0, 0.34, 0, -0.42, 0.045, 0.02), 0.65, 0.42, -0.4)] },
    { kl: [0xffffff, 0xffffff], v: [draai(staaf(-0.27, 0.16, -0.24, -0.22, 0.05, 0.03), 0.65, 0.42, -0.4)] }] },
  bril: { rand: 0x3a1030, gloed: 0xffc0d8, vonk: [0xffffff, 0xff4a6a], lagen: [
    { rand: 1, kl: [0xffffff, 0xe8dcc8], v: [staaf(-0.96, 0.34, -0.62, 0.78, 0.085, 0.05), staaf(0.96, 0.34, 0.62, 0.78, 0.085, 0.05), [[-1.02, 0.44], [1.02, 0.44], [1.02, -0.3], [0.86, -0.5], [0.4, -0.54], [0.16, -0.36], [0, -0.02], [-0.16, -0.36], [-0.4, -0.54], [-0.86, -0.5], [-1.02, -0.3]]] },
    { kl: [0xff5a6a, 0xd81430], v: [[[-0.88, 0.28], [-0.14, 0.28], [-0.2, -0.16], [-0.42, -0.38], [-0.78, -0.36], [-0.88, -0.2]]] },
    { kl: [0x4ae8ff, 0x0a9ae0], v: [[[0.88, 0.28], [0.14, 0.28], [0.2, -0.16], [0.42, -0.38], [0.78, -0.36], [0.88, -0.2]]] },
    { kl: [0xffd0d8, 0xffd0d8], v: [staaf(-0.74, 0.12, -0.56, 0.18, 0.045)] }, { kl: [0xe0fbff, 0xe0fbff], v: [staaf(0.3, 0.12, 0.48, 0.18, 0.045)] }] },
  waaier: { rand: 0x6a0a10, gloed: 0xffc87a, vonk: [0xfff0b0, 0xff4a3a], lagen: [
    { rand: 1, kl: [0xff6a5a, 0xd01820], v: boog(0.3, 1.1, 0.34, Math.PI - 0.34, 16, 0, -0.38, 1.12) },
    { kl: [0xffe68a, 0xf4b01e], v: boog(0.98, 1.1, 0.34, Math.PI - 0.34, 16, 0, -0.38, 1.12) },
    { kl: [0xffe08a, 0xd8901a], v: Array.from({ length: 7 }, (_, i) => { const a = 0.42 + (Math.PI - 0.84) * i / 6; return staaf(0, -0.38, Math.cos(a) * 1.02, -0.38 + Math.sin(a) * 1.14, 0.03, 0.045); }) },
    { rand: 1, kl: [0xffd84a, 0xe89a14], v: [rond(0, -0.42, 0.15, 0.15, 12), staaf(0, -0.5, 0, -0.72, 0.04), [[-0.08, -0.7], [0.08, -0.7], [0.15, -1.04], [-0.15, -1.04]]] }] },
  zwam: { rand: 0x0a3a4a, gloed: 0x7affe0, vonk: [0xe8fff8, 0x1fd8b8], lagen: [
    { rand: 1, kl: [0xfff8e4, 0xe0c890], v: [[[-0.36, 0.16], [0.12, 0.16], [0.2, -0.94], [-0.42, -0.94]], [[0.5, -0.26], [0.72, -0.26], [0.78, -0.94], [0.44, -0.94]]] },
    { rand: 1, kl: [0x6affe4, 0x0fa8a4], v: [[...Array.from({ length: 13 }, (_, i) => { const a = Math.PI * i / 12; return [-0.12 + Math.cos(a) * 0.86, 0.1 + Math.sin(a) * 0.88]; }), [-0.7, -0.08], [0.46, -0.08]], [...Array.from({ length: 9 }, (_, i) => { const a = Math.PI * i / 8; return [0.61 + Math.cos(a) * 0.38, -0.34 + Math.sin(a) * 0.38]; }), [0.36, -0.44], [0.86, -0.44]]] },
    { kl: [0xffffff, 0xd8fff4], v: [rond(-0.4, 0.42, 0.17, 0.14, 12, 0.5), rond(0.08, 0.62, 0.15, 0.13, 12), rond(0.36, 0.28, 0.12, 0.13, 10), rond(-0.08, 0.24, 0.1, 0.09, 10), rond(0.58, -0.16, 0.09, 0.07, 8)] }] },
  komeet: { rand: 0x16208a, gloed: 0x9ae8ff, vonk: [0xffffff, 0x3ab0ff], lagen: [
    { rand: 1, kl: [0x5ad0ff, 0x2a7af0], v: [[[-0.72, 0.04], [-0.1, 0.36], [1.02, 1.0], [0.56, 0.42], [0.98, 0.4], [0.5, 0.0], [0.72, -0.18], [0.1, -0.78]]] },
    { kl: [0xe8fbff, 0xa8e8ff], v: [[[-0.5, 0.06], [0.0, 0.26], [0.66, 0.68], [0.32, 0.26], [0.56, 0.24], [0.2, -0.1], [0.06, -0.5]]] },
    { rand: 1, kl: [0xffe88a, 0xff9a2a], v: [rond(-0.4, -0.4, 0.5, 0.5, 22)] },
    { kl: [0xe07a14, 0xd8640a], v: [rond(-0.56, -0.28, 0.11, 0.11, 10), rond(-0.26, -0.56, 0.13, 0.13, 10), rond(-0.62, -0.62, 0.07, 0.07, 8)] },
    { kl: [0xffffff, 0xfff4c8], v: [rond(-0.24, -0.16, 0.14, 0.08, 10, -0.6)] }] },
  eend: { rand: 0xb85408, gloed: 0xffe67a, vonk: [0xfff6b0, 0x3ac8f0], lagen: [
    { rand: 1, kl: [0xff9a2a, 0xf0641a], v: [[[0.58, 0.5], [1.04, 0.42], [1.0, 0.24], [0.56, 0.2]]] },
    { rand: 1, kl: [0xffec5a, 0xffb21a], v: [rond(-0.08, -0.38, 0.8, 0.5, 24), rond(0.32, 0.4, 0.46, 0.46, 22), [[-0.98, 0.16], [-0.8, -0.5], [-0.3, 0.0], [-0.56, 0.04]], [[-0.1, 0.1], [0.4, -0.2], [0.7, 0.1], [0.3, 0.4]]] },
    { kl: [0xffd23a, 0xf59a12], v: [rond(-0.2, -0.32, 0.36, 0.22, 16, -0.15)] },
    { kl: [0x1a2440, 0x1a2440], v: [rond(0.44, 0.52, 0.085, 0.11, 10)] },
    { kl: [0xffffff, 0xffffff], v: [rond(0.47, 0.56, 0.035, 0.035, 6)] }] },
};

const linksom = (p) => { let s = 0; for (let i = 0; i < p.length; i++) { const [a, b] = p[i], [c, d] = p[(i + 1) % p.length]; s += a * d - c * b; } return s < 0 ? p.slice().reverse() : p; };
// een veelhoek w breder rondom: elk punt schuift langs de deellijn van zijn hoek
const breder = (p0, w) => { const p = linksom(p0), n = p.length; return p.map((b, i) => { const a = p[(i + n - 1) % n], c = p[(i + 1) % n], N = (u, v) => { const l = Math.hypot(v[0] - u[0], v[1] - u[1]) || 1; return [(v[1] - u[1]) / l, -(v[0] - u[0]) / l]; }, q = N(a, b), r = N(b, c); let x = q[0] + r[0], y = q[1] + r[1]; const l = Math.hypot(x, y) || 1; x /= l; y /= l; const d = w / Math.max(0.42, x * q[0] + y * q[1]); return [b[0] + x * d, b[1] + y * d]; }); };
const RAND = 0.1;

// het beeld op de piste: straal R (m), dikte D. Kijkt naar +z en -z.
export function vlokVorm(THREE, naam, R = 0.7, D = 0.18) {
  const q = VLOKKEN[naam] || VLOKKEN.vlok, pos = [], col = [], a = new THREE.Color(), b = new THREE.Color(), c = new THREE.Color();
  const punt = (x, y, z, k0, k1) => { pos.push(x * R, y * R, z); a.setHex(k0); b.setHex(k1); c.lerpColors(b, a, Math.min(1, Math.max(0, y * 0.5 + 0.5))); col.push(c.r, c.g, c.b); };
  const vlak = (p, z, k0, k1) => { const t = THREE.ShapeUtils.triangulateShape(p.map(([x, y]) => new THREE.Vector2(x, y)), []); for (const [i, j, k] of t) { for (const n of [i, j, k]) punt(...p[n], z, k0, k1); for (const n of [i, k, j]) punt(...p[n], -z, k0, k1); } };
  for (const l of q.lagen) if (l.rand) for (const v of l.v) {
    const p = breder(v, RAND), z = D / 2, n = p.length; vlak(p, z, q.rand, q.rand);
    for (let i = 0; i < n; i++) { const [x0, y0] = p[i], [x1, y1] = p[(i + 1) % n]; for (const [x, y, s] of [[x0, y0, -z], [x1, y1, -z], [x1, y1, z], [x0, y0, -z], [x1, y1, z], [x0, y0, z]]) punt(x, y, s, q.rand, q.rand); }
  }
  q.lagen.forEach((l, i) => { for (const v of l.v) vlak(linksom(v), D / 2 + 0.014 * (i + 1), ...l.kl); });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); return g;
}

// dezelfde vorm als icoon
let nr = 0;
const hex = (k) => '#' + k.toString(16).padStart(6, '0');
export function vlokSvg(naam, cls = '') {
  const q = VLOKKEN[naam] || VLOKKEN.vlok, id = 'vl' + nr++, pad = (v) => v.map((p) => 'M' + p.map(([x, y]) => `${(24 + x * 20).toFixed(1)} ${(24 - y * 20).toFixed(1)}`).join('L') + 'Z').join('');
  return `<svg class="${cls}" viewBox="0 0 48 48" aria-hidden="true"><defs>${q.lagen.map((l, i) => `<linearGradient id="${id}${i}" gradientUnits="userSpaceOnUse" x1="0" y1="4" x2="0" y2="44"><stop stop-color="${hex(l.kl[0])}"/><stop offset="1" stop-color="${hex(l.kl[1])}"/></linearGradient>`).join('')}</defs>`
    + `<path d="${pad(q.lagen.filter((l) => l.rand).flatMap((l) => l.v))}" fill="${hex(q.rand)}" stroke="${hex(q.rand)}" stroke-width="4" stroke-linejoin="round"/>${q.lagen.map((l, i) => `<path d="${pad(l.v.map(linksom))}" fill="url(#${id}${i})"/>`).join('')}</svg>`;
}
