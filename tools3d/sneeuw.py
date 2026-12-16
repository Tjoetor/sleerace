# Maakt naadloze sneeuwtexturen (normaalkaart in RGB, holtes in alfa) voor het spel.
#   sneeuw_n.webp  : verse poeder (korrel, klontjes, windribbels, zachte deining), 1024 px = 4 m
#   ribbel_n.webp  : geprepareerde piste (ribbels van de pistenbully, korrel, afgebrokkelde randjes), 1024 px = 2 m
import numpy as np, sys
from PIL import Image
out = sys.argv[1]
rng = np.random.default_rng(7)
def band(n, lo, hi, aniso=(1, 1), seed=None):
    """naadloze ruis met golflengtes tussen lo en hi pixels (via de FFT is ze vanzelf herhaalbaar)"""
    r = np.random.default_rng(seed) if seed is not None else rng
    f = np.fft.fft2(r.standard_normal((n, n)))
    fy = np.fft.fftfreq(n)[:, None] * aniso[1]; fx = np.fft.fftfreq(n)[None, :] * aniso[0]
    k = np.sqrt(fx * fx + fy * fy) + 1e-9
    w = np.exp(-0.5 * ((np.log(k) - np.log(1 / np.sqrt(lo * hi))) / (0.5 * np.log(hi / lo) + 1e-9)) ** 2)
    h = np.real(np.fft.ifft2(f * w)); return h / h.std()
def to_normal(h, strength, px):
    gx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) / (2 * px); gy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) / (2 * px)
    nx, ny, nz = -gx * strength, -gy * strength, np.ones_like(h); l = np.sqrt(nx * nx + ny * ny + nz * nz)
    return nx / l, ny / l, nz / l
def cavity(h, r):
    """hoe diep ligt een punt onder zijn omgeving: holtes worden donkerder en blauwer"""
    f = np.fft.fft2(h); n = h.shape[0]; fy = np.fft.fftfreq(n)[:, None]; fx = np.fft.fftfreq(n)[None, :]
    blur = np.real(np.fft.ifft2(f * np.exp(-2 * (np.pi * r) ** 2 * (fx * fx + fy * fy))))
    return np.clip(0.5 + (h - blur) * 0.45, 0, 1)
def save(name, h, strength, px, cav_r, q=82):
    nx, ny, nz = to_normal(h, strength, px); c = cavity(h / h.std(), cav_r)
    c = np.clip(0.35 + c * 1.0, 0, 1)
    img = np.stack([(nx * 0.5 + 0.5), (ny * 0.5 + 0.5), (nz * 0.5 + 0.5), c], -1)
    big = Image.fromarray((np.clip(img, 0, 1) * 255 + 0.5).astype(np.uint8), 'RGBA')
    big.resize((512, 512), Image.LANCZOS).save(f'{out}/{name}.webp', quality=q, method=6, exact=True)   # 512 px: een derde van het gewicht, de korrel blijft
    Image.fromarray((np.clip(img[..., :3], 0, 1) * 255).astype(np.uint8)).save(f'{out}/{name}_kijk.png')
    Image.fromarray((c * 255).astype(np.uint8)).save(f'{out}/{name}_holte.png')
    print(name, 'h', h.min().round(3), h.max().round(3))
N = 1024
# ---- poeder: 1024 px = 4 m, dus 1 px = 3,9 mm. Hoogtes in meter.
px = 4.0 / N
grain = band(N, 2, 5, seed=1) * 0.0007                       # korrel: kristallen van 1 à 2 cm
clump = band(N, 10, 28, seed=2); clump = np.maximum(clump, -0.4) * 0.0028             # klontjes van 4 tot 10 cm, bol naar boven
lump = band(N, 40, 110, seed=6) * 0.006                      # bobbels van 15 tot 40 cm
rip = band(N, 40, 90, aniso=(0.5, 1), seed=3) * 0.004        # lichte windribbels
swell = band(N, 200, 500, seed=5) * 0.02                     # zachte deining van een meter
h = grain + clump + lump + rip + swell
save('sneeuw_n', h, 1.0, px, 10)
# ---- piste: 1024 px = 2 m. Ribbels in de rijrichting (v), 16 per tegel = 12,5 cm per ribbel, 2,2 cm hoog; de kam is scherp, het dal rond.
px = 2.0 / N
x = np.arange(N)[None, :] / N; y = np.arange(N)[:, None] / N
wob = band(N, 300, 900, aniso=(1, 0.5), seed=11) * 0.0022    # de ribbels lopen niet kaarsrecht
ph = (x * 16 + wob * 16) % 1.0
ridge = (1 - np.abs(ph * 2 - 1)) ** 0.7                      # zaagtand met een scherpe kam
crumble = np.clip(band(N, 6, 16, seed=12) * 0.5 + 0.1, 0, 1) # afgebrokkelde stukjes op de kam
h = ridge * 0.022 * (0.82 + 0.18 * band(N, 80, 200, aniso=(1, 0.3), seed=13)) - ridge * crumble * 0.006 + band(N, 2, 5, seed=14) * 0.0011 + band(N, 150, 400, seed=15) * 0.004
save('ribbel_n', h, 1.0, px, 8)
