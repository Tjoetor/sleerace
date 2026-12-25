// De kalender van de pistemaker: voor elke dag van het jaar (1 januari eerst, met 29 februari erbij) zes tekens: huis, gast, worp en regel (pistemaker.js).
// Gemaakt en nagereden door test/pistemaker.mjs, nooit met de hand. Elk jaar komt dezelfde piste op dezelfde dag terug, met een nieuwe ranking.
export const EERSTE = 20261226;   // vanaf deze dag is de piste van de dag gemaakt; daarvoor was het een gewone piste met een gekke regel
const LETTER = { n: 'nieuw', k: 'koe', t: 'turbo', s: 'spiegel', r: 'reus', p: 'platen', d: 'nacht', b: 'bal', m: 'mini', a: 'ram', g: 'glad', c: 'ster' };
export const DAGEN = [
  '------0s0l1a08090m0j010n03080n0d031p1b0n0n1n0b0n140a2g050u5r0e070n0w0i0n0h0e0s000k3n0p0o0n0f0c0p1c0w2c120d0n0v0s0n0k0h1d',
  '1r0g0n0l0t0n0o005a150l0g0t040n0g051n060f0b1q014n17020n160p0m1f071s040m0n0q0t0n070n0d010g0n1s060n1h081p1u0o1r1i0i1n13000n',
  '0z050t1k0j0n100t0n0r091c1m030a110q0n1j0f0n180l0p1l080n020i0n1o0u0s0u051b1t070n1a0h0n0a0e1g1e0q1n0m0k1n0y0w1t0x081m0m061n',
  '190m5n1p021n0n0j1d090b1n0s00jn0i0s3p1d0k6a1r0r2n030w1n080o0c00014n1g030n0o0v1r0d0h0t0p0l0n0w0p0n0l0s0b0e0m0n05004n1b010g',
  '140t0s0h031n1h060n0j026k120p0n060nbn1c080d070u0m0t0s0n1n0f0n0k09mp0c0j1n16072n0v010a170o0s1f0a0n13060n1q0i0r100r0n01040n',
  '1k0e0b0f0n0g15080n1o0d0n1j0a1a1u0c1n110m0n0g0t1c1i075t0q0i0n020w1n0u0n0d040s0n1s092n1e0c2m1m052s0r0e0n0y0j3n0s063a180w5n',
  '0z080n0m0g0r1l0u0p1a0b0n1t000n090k8t0n050n0a0j1n1r0d1b0x0e0c190v2n060qgn0h042p0p0g0n14020n0e010a1p0n0m1d0u1n0j0h0n000o0d',
  '0o0b1n0i080n0w0g0r050d2s1g020n0l0p0n0c0d0m08075n03010n0d0o1c1b0r5t1n0k0n17030n1h0a0g07000n0v0m4n1c0v0m16061d0t0t0n120c1n',
  '130i0s01030n0f020n10041p0k074a1k0d1n110a0n1j0b1r1o0g0n0g080n1q0o0g150m0b0q0h0n1t0l0n1e0s5t1l090n0y0n0n18040c0h0q0s1i0e0n',
  '0u0j0n0z0i1b020t5n1f0k1n0s088g090c0d04051n1a090n1r0m0m0m010n1m072n0a0r0a140q1g1s030n1908cn0p0v5p0j0p0n0o0l0n0r012r060a0t',
  '1g0e0n000k3n080h0b0n0o1n0x0n0n1u0i0c0w020g1b000n0c010n16057k0f0f0n050h9n0e0t0s170b2m1p0k1n0i0p1n1n020d130d0n1d0e2n0g0u4p',
  '03070r0v0qen0d000n1h0t1a070b0n01060n1l0f0t1c0e0c100c0n1f0u0n1j040b0l031n090l0n15011g1q060s12080n0q0r0n0t0o3k0k0t0n110u0n',
  '1e090d1o030m1a0q1n0p041n0z0d1s1k0r0n0m0v0n000j1p0o0s0c1m0l0n020p0n14000t1t041n040a3n1b052a0u0h0b180o3n1i0s0n0f0kfk0r0m0n',
  '0a0n0n0s0u1m06097d1r0p0n08061n160q0m0x050n19019n1u0k0a0h000s1s020n0c040n0n0d0b170r1n050j4n1n0c1g1f054r1j0g0n1h0b0n0w0u0c',
  '1q071n0v030n1g0s3d0y020t030m1n1d0w5n0i010g1c0o0n1p002n070t0p0j0k0r1l060n0l0e0n0d090a010w0n0o0f0n1e0n2d0g0c0m13030n0k0j0n',
  '120s0c1b0g0n000h3n0m0i0t0e0p0g0t002n09080n040t0s150c1n0z060n1k010r100j0b140u1n1m0h1n1t0b0p110g0n02023n1a0c1d1o059k170n1n',
  '0a080n1s0m0r1i040n05070n0w0e0a1r0h0s0q0c0n180j5n0r0k0t0f0s1n0p080n0s02gb1u0n1m0u0g4n1c0d0n070p3k190u7n0i0i0n0x030g160e0p',
  '0d040n060k1n030o0m1f0h0n080c0n1g0u1c1n0j6a0b095n0n022n1h040r1p0e0n1d013n0j000t0l080c1j0t1n0b0h1n150o0b0c0c0n------------',
  '1g000n0b020n040w1n0b0c7n0c020n------',
].join('');
const BEGIN = [0, 31, 60, 91, 121, 152, 182, 213, 244, 274, 305, 335];
// de piste van deze dag zonder de datum ervoor (mk1g001nieuw), of null als er geen gemaakte piste is
export function gemaakt(jjjjmmdd) {
  if (jjjjmmdd < EERSTE) return null;
  const n = (BEGIN[Math.floor(jjjjmmdd / 100) % 100 - 1] + jjjjmmdd % 100 - 1) * 6, c = DAGEN.slice(n, n + 6); return LETTER[c[5]] ? 'mk' + c.slice(0, 5) + LETTER[c[5]] : null;
}
