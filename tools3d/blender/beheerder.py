# Blender (bpy, zonder scherm): de sneeuwscooter van de pistebeheerder, zijn snor en zijn fluitje (17 dec 2026).
# De beheerder zelf is het model van het mannetje, groter gezet en in een oranje pak (src/beheerder3d.js); hier staat alleen wat erbij komt.
#   scooter = in het frame van de slee (voorkant = -Z, sneeuw op y 0, maten zoals de slee: het spel vergroot alles 1,6 keer)
#   snor, fluit = in de rusthouding van het mannetje (kijkt naar +Z, 1,7 hoog, mond op y 1,275): het spel hangt ze per houding aan het hoofd
# Alles deelt één plaatje (kleur, plooien, holtes+ruwheid+metaal), gebakken met bakken.py. tools3d/beheerder.mjs hangt de plaatjes aan het model.
# Gebruik: python3 tools3d/blender/beheerder.py -- <uitmap> [vorm]     ("vorm" = alleen de vorm, niet bakken)
import bpy, sys, os, math
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
argv = sys.argv[sys.argv.index('--') + 1:]; OUT = argv[0]; VORM = len(argv) > 1
bpy.ops.wm.read_factory_settings(use_empty=True)
from vormen import *
from bakken import *

def ring_se(half, bot, top, z, n=20, e=0.6):                  # superellips: vlakke bodem, ronde flanken
    out = []
    for i in range(n):
        a = 2 * PI * i / n; ca, sa = math.cos(a), math.sin(a)
        out.append((half * math.copysign(abs(ca) ** e, ca), (top + bot) / 2 + (top - bot) / 2 * math.copysign(abs(sa) ** e, sa), z))
    return out
def box(v, x0, x1, y0, y1, z0, z1, m): sweep(v, [((x0 + x1) / 2, (y0 + y1) / 2, z0), ((x0 + x1) / 2, (y0 + y1) / 2, z1)], [(-(x1 - x0) / 2, -(y1 - y0) / 2), ((x1 - x0) / 2, -(y1 - y0) / 2), ((x1 - x0) / 2, (y1 - y0) / 2), (-(x1 - x0) / 2, (y1 - y0) / 2)], m, up=(1, 0, 0))
def bol(v, c, r, m, n=10, k=6, squash=(1, 1, 1)):             # bol rond c
    rows = [[(c[0] + r * squash[0] * math.sin(PI * (j + 0.5) / k) * math.cos(2 * PI * i / n), c[1] + r * squash[1] * math.cos(PI * (j + 0.5) / k), c[2] + r * squash[2] * math.sin(PI * (j + 0.5) / k) * math.sin(2 * PI * i / n)) for i in range(n)] for j in range(k)]
    v.grid(rows, m, closed_u=True, caps=True)

# ================= de sneeuwscooter =================
# Zit op y 0,60 (z 0,15 tot 1,05), handvatten op (±0,32; 0,985; 0,18), voetplanken op y 0,205 (x ±0,34), trekhaak achteraan op (0; 0,34; 1,66).
def scooter():
    parts = []
    # rups: een band rond twee wielen, onder de tunnel
    r = 0.15; st = []
    for i in range(9): a = -PI / 2 + PI * i / 8; st.append((r + r * math.sin(a), 1.30 + r * math.cos(a)))        # onder → achter → boven
    for i in range(9): a = PI / 2 + PI * i / 8; st.append((r + r * math.sin(a), 0.20 + r * math.cos(a)))         # boven → voor → onder
    v = Vorm(); v.grid([[(x, y, z) for y, z in st] for x in (-0.2, 0.2)], 'Rups', closed_u=True, caps=True); parts.append(obj('rups', v, sharp=50))
    # nokken op de rups (je ziet ze in het silhouet): om de 0,1 m boven en onder
    v = Vorm()
    for z in np.arange(0.24, 1.3, 0.106):
        box(v, -0.2, 0.2, -0.012, 0.004, z, z + 0.035, 'Rups'); box(v, -0.2, 0.2, 0.296, 0.312, z, z + 0.035, 'Rups')
    parts.append(obj('nokken', v, sharp=50))
    # tunnel over de rups, met voetplanken opzij en een spatlap achteraan
    v = Vorm(); sweep(v, [(0, 0.365, -0.05), (0, 0.365, 1.47)], rrect(0.52, 0.10, 0.025), 'Chassis', up=(1, 0, 0))
    for sx in (-1, 1):
        box(v, sx * 0.34 - 0.09, sx * 0.34 + 0.09, 0.185, 0.205, -0.42, 0.9, 'Chassis')
        box(v, sx * 0.255 - 0.012, sx * 0.255 + 0.012, 0.19, 0.33, -0.42, 1.3, 'Chassis')                            # zijwand van de tunnel
        box(v, sx * 0.34 - 0.09, sx * 0.34 + 0.09, 0.2, 0.3, -0.46, -0.42, 'Chassis')                                # teenkap
    box(v, -0.23, 0.23, 0.05, 0.34, 1.47, 1.49, 'Rubber')
    parts.append(obj('tunnel', v, sharp=50, bevel=0.006))
    # zadel: lang, met een opstaande rug
    path = [(0, 0.505, 0.02), (0, 0.515, 0.3), (0, 0.52, 0.75), (0, 0.535, 1.0), (0, 0.61, 1.2), (0, 0.76, 1.3)]; sc = [(0.8, 0.8), (1, 1), (1, 1), (1, 1), (0.95, 0.9), (0.8, 0.55)]
    v = Vorm(); sweep(v, spline(path, 4), rrect(0.36, 0.19, 0.06, 3), 'Zadel', scale=[sc[min(len(sc) - 1, i // 4)] for i in range((len(path) - 1) * 4 + 1)], up=(1, 0, 0)); parts.append(obj('zadel', v, sharp=60))
    # motorkap: van een spitse neus naar het dashboard
    Z = np.concatenate([np.linspace(-1.44, -1.39, 2), np.linspace(-1.32, -0.72, 8), np.linspace(-0.62, 0.1, 6)]); rows = []
    for z in Z:
        t = (z + 1.44) / 1.54
        half = 0.12 + 0.31 * smooth(t / 0.55) - 0.03 * smooth((t - 0.8) / 0.2); bot = 0.31 - 0.12 * smooth(t / 0.4); top = 0.43 + 0.36 * smooth(t / 0.72)
        if z < -1.4: half *= 0.6; bot += 0.03; top -= 0.03
        rows.append(ring_se(half, bot, top, z))
    v = Vorm(); v.grid(rows, 'Kap', closed_u=True, caps=True); parts.append(obj('kap', v, sharp=50))
    # koplamp: een pod boven op de neus, de lens kijkt naar voren
    v = Vorm(); c = (0, 0.535, -1.06); rows_l, rows_k = [], []
    for j in range(9):
        t = j / 8; z = c[2] - 0.15 + 0.3 * t; rr = 0.105 * math.sin(PI * (0.12 + 0.88 * t) * 0.92 + 0.12) if t > 0 else 0.07
        ring = [(c[0] + rr * 1.25 * math.cos(2 * PI * i / 12), c[1] + rr * 0.78 * math.sin(2 * PI * i / 12) - 0.05 * t, z) for i in range(12)]
        (rows_l if j <= 1 else rows_k).append(ring)
        if j == 1: rows_k.append(ring)
    v.grid(rows_l, 'Lamp', closed_u=True); v.face(rows_l[0][::-1], 'Lamp'); v.grid(rows_k, 'Kap', closed_u=True, caps=False); v.face(rows_k[-1], 'Kap'); parts.append(obj('lamp', v, sharp=50))
    # voorruit: donker glas dat om het stuur buigt en naar achteren leunt
    rows = []
    for k in range(6):
        h = k / 5; y = 0.765 + 0.2 * h; zc = -0.33 + 0.15 * h; half = 0.33 - 0.06 * h * h; front, back = [], []
        for j in range(9):
            x = half * (j / 4 - 1); zz = zc - 0.12 * (1 - (x / half) ** 2)
            front.append((x, y, zz)); back.append((x, y, zz + 0.014))
        rows.append(front + back[::-1])
    v = Vorm(); v.grid(rows, 'Ruit', closed_u=True, caps=True); parts.append(obj('ruit', v, sharp=70))
    # stuur: kolom, stang en twee handvatten
    v = Vorm(); tube(v, [(0, 0.70, -0.14), (0, 0.97, 0.09)], 0.024, 'Chassis', 8, up=(1, 0, 0))
    tube(v, spline([(-0.37, 0.985, 0.2), (-0.2, 0.975, 0.11), (0, 0.968, 0.085), (0.2, 0.975, 0.11), (0.37, 0.985, 0.2)], 4), 0.015, 'Staal', 8, up=(0, 1, 0))
    for sx in (-1, 1): tube(v, [(sx * 0.265, 0.979, 0.143), (sx * 0.38, 0.987, 0.207)], 0.024, 'Rubber', 8, up=(0, 1, 0))
    parts.append(obj('stuur', v, sharp=50))
    # voorste ski's met veerpoot
    for sx in (-1, 1):
        zs = np.linspace(0.1, -1.16, 14); path = [(0, 0.022, z) for z in zs] + [(0, 0.022 + 0.16 * (1 - math.cos(a)), -1.16 - 0.16 * math.sin(a) * 1.5) for a in np.linspace(0, 1.3, 8)[1:]]
        path = at_x(path, sx * 0.52); n = len(path); sc = [(1.0, 1.0)] * n
        for i in range(4): sc[n - 1 - i] = (0.4 + 0.6 * smooth(i / 3.5), 0.85)
        sc[0] = (0.75, 0.9)
        v = Vorm(); sweep(v, path, rrect(0.16, 0.03, 0.01, 1), 'Ski', scale=sc); parts.append(obj('ski', v, sharp=50))
        v = Vorm(); tube(v, [(sx * 0.52, 0.04, -0.58), (sx * 0.52, 0.17, -0.6), (sx * 0.36, 0.34, -0.6)], 0.024, 'Staal', 8, up=(0, 0, 1))
        tube(v, [(sx * 0.5, 0.13, -0.6), (sx * 0.2, 0.24, -0.86)], 0.015, 'Chassis', 6, up=(0, 1, 0)); tube(v, [(sx * 0.5, 0.13, -0.6), (sx * 0.2, 0.24, -0.34)], 0.015, 'Chassis', 6, up=(0, 1, 0))
        tube(v, [(sx * 0.49, 0.16, -0.56), (sx * 0.31, 0.47, -0.5)], 0.034, 'Veer', 10, up=(0, 0, 1))
        box(v, sx * 0.52 - 0.035, sx * 0.52 + 0.035, 0.03, 0.09, -0.66, -0.5, 'Staal')
        parts.append(obj('poot', v, sharp=50))
    # bumper rond de neus
    v = Vorm(); tube(v, spline([(-0.4, 0.27, -0.8), (-0.3, 0.29, -1.3), (0, 0.3, -1.52), (0.3, 0.29, -1.3), (0.4, 0.27, -0.8)], 5), 0.022, 'Chassis', 8, up=(0, 1, 0)); parts.append(obj('bumper', v, sharp=60))
    # achteraan: bagagerek met de rode hulpkoffer, de paal met het zwaailicht en de trekhaak
    v = Vorm(); tube(v, [(-0.22, 0.42, 1.36), (-0.22, 0.5, 1.6), (-0.19, 0.5, 1.66), (0.19, 0.5, 1.66), (0.22, 0.5, 1.6), (0.22, 0.42, 1.36)], 0.016, 'Staal', 8, up=(0, 1, 0))
    tube(v, [(0, 0.345, 1.45), (0, 0.34, 1.66)], 0.016, 'Staal', 8, up=(1, 0, 0)); bol(v, (0, 0.345, 1.67), 0.03, 'Staal')
    tube(v, [(0.2, 0.5, 1.62), (0.2, 1.2, 1.62)], 0.012, 'Staal', 6, up=(1, 0, 0))
    parts.append(obj('rek', v, sharp=50))
    v = Vorm(); box(v, -0.17, 0.17, 0.42, 0.64, 1.37, 1.6, 'Koffer'); parts.append(obj('koffer', v, sharp=50, bevel=0.012))
    v = Vorm(); rows = [[(0.2 + rr * math.cos(2 * PI * i / 10), y, 1.62 + rr * math.sin(2 * PI * i / 10)) for i in range(10)] for rr, y in ((0.05, 1.19), (0.055, 1.2), (0.055, 1.27), (0.04, 1.3), (0.012, 1.315))]
    v.grid(rows, 'Zwaai', closed_u=True, caps=True); box(v, 0.15, 0.25, 1.165, 1.195, 1.57, 1.67, 'Chassis'); parts.append(obj('zwaai', v, sharp=50))
    return join('scooter', parts)

# ================= snor en fluitje (rusthouding van het mannetje) =================
def snor():
    parts = []
    for sx in (-1, 1):
        # de snor: twee dikke lobben die van onder de neus naar buiten en naar beneden hangen (de mondhoeken naar beneden = mopperen)
        path = spline([(sx * -0.012, 1.272, 0.216), (sx * 0.045, 1.268, 0.215), (sx * 0.09, 1.248, 0.199), (sx * 0.126, 1.212, 0.165), (sx * 0.142, 1.18, 0.14)], 4); n = len(path)
        sc = [1.1 if i < 3 else 1.0 if i < 7 else max(0.12, 1 - ((i - 7) / (n - 8)) ** 1.6 * 0.9) for i in range(n)]
        v = Vorm(); sweep(v, path, circle(0.042, 10, 0.62), 'Snor', scale=sc, up=(0, 1, 0)); parts.append(obj('snor', v, sharp=60))
        # een borstelige wenkbrauw boven de bril, schuin naar de neus toe: zo kijkt hij boos, ook met een bril op
        path = spline([(sx * 0.018, 1.452, 0.232), (sx * 0.06, 1.474, 0.226), (sx * 0.112, 1.487, 0.196)], 4); n = len(path)
        sc = [0.55 + 0.45 * math.sin(PI * (0.15 + 0.85 * i / (n - 1))) for i in range(n)]
        v = Vorm(); sweep(v, path, circle(0.02, 8, 0.75), 'Snor', scale=sc, up=(0, 1, 0)); parts.append(obj('brauw', v, sharp=60))
    return join('snor', parts)
def fluit():
    v = Vorm(); a, b = np.array((0.03, 1.262, 0.2)), np.array((0.05, 1.248, 0.27))
    sweep(v, [a, b], rrect(0.03, 0.016, 0.006), 'Fluit', up=(1, 0, 0))
    tube(v, [b + (-0.016, -0.004, 0.012), b + (0.016, -0.004, 0.012)], 0.021, 'Fluit', 10, up=(0, 1, 0))
    return join('fluit', [obj('fluit', v, sharp=50)])

PARTS = [scooter(), snor(), fluit()]
for o in PARTS: print(o.name, len(o.data.polygons), 'vlakken', sum(len(p.vertices) - 2 for p in o.data.polygons), 'driehoeken', [m.name for m in o.data.materials])
if VORM:
    bpy.ops.object.select_all(action='SELECT')
    bpy.ops.export_scene.gltf(filepath=f'{OUT}/beheerder_vorm.glb', export_format='GLB', use_selection=True, export_materials='EXPORT', export_tangents=False, export_apply=True, export_image_format='NONE')
    print('vorm klaar'); sys.exit(0)

# ================= stoffen =================
ORANJE = (1.0, 0.27, 0.015)
def m_Kap(n):                                                    # oranje lak, zwarte buik, een band met zwart-gele waarschuwingsstrepen opzij
    low = n.inv(n.step(n.Z, 0.245, 0.255)); side = n.inv(n.step(n.NZ, 0.35, 0.6))
    bandz = n.mul(n.band(n.Z, 0.275, 0.345, 0.003), side); streep = n.band(n.fract(n.mul(n.add(n.Y, n.mul(n.Z, 0.9)), 7.0)), -1, 0.5, 0.03)
    wit = n.mul(n.band(n.abs(n.X), -1, 0.03, 0.003), n.step(n.NZ, 0.35, 0.6))                       # witte baan over de rug
    c = n.mix(lak(n), tuple(v * 0.9 for v in ORANJE), ORANJE); c = n.mix(wit, c, WIT); c = n.mix(bandz, c, n.mix(streep, (1.0, 0.72, 0.02), G3(0.02))); c = n.mix(low, c, ZWART)
    n.set(c, n.mixf(low, 0.22, 0.6))
def m_Chassis(n): plastic(n, G3(0.03), 0.5)
def m_Rups(n):
    rib = n.tri(n.mul(n.Y, 19.0)); f = n.noise(300, 2); n.set(n.mix(f, G3(0.02), G3(0.045)), 0.85, bump=n.add(rib, n.mul(f, 0.2)), strength=0.8, dist=0.006)
def m_Zadel(n):                                                  # zwart vinyl met stiksel in de lengte en dwarse banen
    f = n.noise(600, 2); st = n.max(n.band(n.abs(n.sub(n.abs(n.X), 0.1)), -1, 0.004, 0.002), n.band(n.tri(n.mul(n.Y, 5.0)), -1, 0.02, 0.006))
    n.set(n.mix(st, n.mix(f, G3(0.035), G3(0.06)), G3(0.012)), 0.55, bump=n.sub(f, n.mul(st, 4.0)), strength=0.5, dist=0.003)
def m_Ruit(n): s = n.noise(8, 2); n.set(n.mix(s, (0.02, 0.035, 0.06), (0.05, 0.08, 0.12)), 0.06, metal=0.85)
def m_Lamp(n):
    ri = n.tri(n.mul(n.X, 60.0)); n.set(n.mix(ri, (1.0, 0.95, 0.72), (1.0, 0.98, 0.9)), 0.12, bump=ri, strength=0.3, dist=0.002)
def m_Ski(n):                                                    # zwarte kunststof ski met een oranje baan bovenop
    top = n.step(n.NZ, 0.5, 0.8); baan = n.mul(n.band(n.abs(n.sub(n.abs(n.X), 0.52)), -1, 0.028, 0.003), top); f = n.noise(300, 2)
    n.set(n.mix(baan, n.mix(f, G3(0.025), G3(0.045)), ORANJE), 0.4, bump=f, strength=0.08, dist=0.0005)
def m_Veer(n):                                                   # gele schroefveer
    co = n.tri(n.mul(n.add(n.Z, n.mul(n.abs(n.X), 0.6)), 34.0)); n.set(n.mix(co, (0.5, 0.33, 0.0), (1.0, 0.75, 0.03)), 0.35, bump=co, strength=0.9, dist=0.01)
def m_Koffer(n):                                                 # rode hulpkoffer met een wit kruis bovenop en achteraan
    top = n.step(n.NZ, 0.5, 0.8); back = n.inv(n.step(n.NY, -0.8, -0.5))
    kt = n.mul(top, n.max(n.mul(n.band(n.abs(n.X), -1, 0.028, 0.002), n.band(n.abs(n.add(n.Y, 1.485)), -1, 0.085, 0.002)), n.mul(n.band(n.abs(n.X), -1, 0.085, 0.002), n.band(n.abs(n.add(n.Y, 1.485)), -1, 0.028, 0.002))))
    kb = n.mul(back, n.max(n.mul(n.band(n.abs(n.X), -1, 0.025, 0.002), n.band(n.abs(n.sub(n.Z, 0.53)), -1, 0.075, 0.002)), n.mul(n.band(n.abs(n.X), -1, 0.075, 0.002), n.band(n.abs(n.sub(n.Z, 0.53)), -1, 0.025, 0.002))))
    f = n.noise(200, 2); n.set(n.mix(n.max(kt, kb), n.mix(f, (0.62, 0.02, 0.02), (0.78, 0.035, 0.03)), WIT), 0.42, bump=f, strength=0.1, dist=0.001)
def m_Zwaai(n):
    ri = n.tri(n.mul(n.Z, 70.0)); n.set(n.mix(ri, (1.0, 0.36, 0.0), (1.0, 0.55, 0.05)), 0.1, bump=ri, strength=0.5, dist=0.003)
def m_Snor(n):                                                   # grijze snor: haren die naar buiten en naar beneden lopen
    h = n.noise(140, 3, 0.6, (0.12, 1, 0.5)); g = n.noise(22, 2)
    c = n.mix(h, G3(0.16), G3(0.62)); c = n.mix(g, c, (0.42, 0.4, 0.37)); n.set(c, 0.9, bump=h, strength=1.0, dist=0.008)
def m_Fluit(n): plastic(n, (0.75, 0.03, 0.03), 0.25)
MAKERS = {k[2:]: v for k, v in list(globals().items()) if k.startswith('m_')}
bak(PARTS, MATS, MAKERS, OUT, 'beheerder', zoom={'scooter': 1.0, 'snor': 2.2, 'fluit': 1.6}, size=1024)
