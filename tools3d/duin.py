# Diepsneeuw (16 dec, Andy: "die diepsneeuw van de still"): een naadloze kaart met windgevormde sneeuwduinen.
#   duin_n.webp : normaalkaart in RGB (groen omhoog = v omhoog, zoals three.js verwacht), hoogte in alfa (kam = licht, kom = blauwig)
# Het spel leest ze in wereldmaten op twee schalen (23 m en 57 m per tegel), bovenop de echte golving van de kom.
import numpy as np, sys
from PIL import Image
out = sys.argv[1]
def band(n, lo, hi, aniso=(1, 1), seed=0):
    r = np.random.default_rng(seed); f = np.fft.fft2(r.standard_normal((n, n)))
    fy = np.fft.fftfreq(n)[:, None] * aniso[1]; fx = np.fft.fftfreq(n)[None, :] * aniso[0]
    k = np.sqrt(fx * fx + fy * fy) + 1e-9
    w = np.exp(-0.5 * ((np.log(k) - np.log(1 / np.sqrt(lo * hi))) / (0.5 * np.log(hi / lo) + 1e-9)) ** 2)
    h = np.real(np.fft.ifft2(f * w)); return h / h.std()
def warp(h, dx, dy):
    """h gelezen op (x + dx, y + dy), naadloos, met bilineair mengen"""
    n = h.shape[0]; y, x = np.mgrid[0:n, 0:n].astype(np.float64); x = (x + dx) % n; y = (y + dy) % n
    x0 = np.floor(x).astype(int); y0 = np.floor(y).astype(int); fx = x - x0; fy = y - y0; x1 = (x0 + 1) % n; y1 = (y0 + 1) % n
    return h[y0, x0] * (1 - fx) * (1 - fy) + h[y0, x1] * fx * (1 - fy) + h[y1, x0] * (1 - fx) * fy + h[y1, x1] * fx * fy
N = 512
big = band(N, 190, 480, seed=22)                              # kussens: brede, ronde ruggen
drift = band(N, 95, 230, aniso=(1, 0.5), seed=21)             # verstuivingen, langgerekt in de windrichting
drift = warp(drift, 5 * drift, 0)                             # de wind duwt ze scheef: flauwe loefzijde, steile lijzijde
crest = 1 - np.abs(band(N, 230, 460, aniso=(1, 0.45), seed=23)); crest = np.clip(crest, 0, 1) ** 3.2   # hier en daar een scherpe kam (wechte)
h = 0.7 * big + 0.2 * drift + 0.42 * crest * (0.5 + 0.5 * np.tanh(big))
h -= h.mean()
gx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) / 2; gy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) / 2
k = 0.15 / np.sqrt((gx * gx + gy * gy).mean()); gx *= k; gy *= k     # gemiddelde helling 0,17: bij lage zon al een duidelijk licht-donker
print('helling max', np.sqrt(gx * gx + gy * gy).max().round(2))
nx, ny, nz = -gx, gy, np.ones_like(h); l = np.sqrt(nx * nx + ny * ny + nz * nz)
lo, hi = np.percentile(h, 2), np.percentile(h, 98); a = np.clip((h - lo) / (hi - lo), 0, 1)
img = np.stack([nx / l * 0.5 + 0.5, ny / l * 0.5 + 0.5, nz / l * 0.5 + 0.5, a], -1)
Image.fromarray((np.clip(img, 0, 1) * 255 + 0.5).astype(np.uint8), 'RGBA').save(f'{out}/duin_n.webp', quality=88, method=6, exact=True)
# kijkplaatje: belicht van links met een lage zon
L = np.array([-0.85, 0.2, 0.33]); L /= np.linalg.norm(L); sh = np.clip((nx * L[0] + ny * L[1] + nz * L[2]) / l, 0, 1)
Image.fromarray((np.clip(0.25 + sh * 1.6, 0, 1) * 255).astype(np.uint8)).save(f'{out}/duin_kijk.png')
