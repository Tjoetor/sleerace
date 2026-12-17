# Blender (bpy, zonder scherm): de onderdelen uit de winkel als echte vormen die je op de slee en op het kind ziet (17 dec 2026).
#   slee1 Gladde glijders = bobkuip op lange chromen glijders     slee2 Brede latten = twee brede ski's onder de houten slee
#   slee3 Lichte slee     = dun buisframe met een stoffen zit      hoofd1 Aero-helm  = druppelvorm naar achteren
#   hoofd2 Crashhelm      = ronde helm met kinbeugel               hoofd3 Skibril    = grote bril met spiegelglas en brede band
#   boot1 Stuurboots      = vin achter de hak                      boot2 Remboots    = dikke zool met metalen hakplaat
#   boot3 Spikeboots      = metalen pinnen onder de zool
# De sleeën staan in het frame van de slee (voorkant = -Z, zit op y 0,31), hoofd en boots in de rusthouding van het kind (kijkt naar +Z,
# 1,7 hoog; links = +X): het spel zet ze per houding op het bot (Head, LeftFoot, RightFoot; zie src/kid2.js en src/gear3d.js).
# Alles deelt één plaatje. Kleur, plooien, holtes+ruwheid+metaal worden gebakken; in de alfa van de kleur staat waar het spel mag kleuren
# (kuip, ski's, zit en helm krijgen de kleur van het kind). tools3d/onderdelen.mjs hangt de plaatjes aan het model.
# Gebruik: python3 tools3d/blender/onderdelen.py -- docs/assets/kid2_hi.glb <uitmap> [vorm]     ("vorm" = alleen de vorm, niet bakken)
import bpy, bmesh, sys, math, json, struct
import numpy as np
argv = sys.argv[sys.argv.index('--') + 1:]; KID, OUT = argv[0], argv[1]; VORM = len(argv) > 2
bpy.ops.wm.read_factory_settings(use_empty=True)
PI = math.pi

# ---------- het kind opmeten (rusthouding): omtrek van het hoofd voor de band van de bril, omtrek van de zool voor de boots ----------
def read_kid(src):
    f = open(src, 'rb'); f.read(12); n, _ = struct.unpack('<II', f.read(8)); j = json.loads(f.read(n)); m, _ = struct.unpack('<II', f.read(8)); bin_ = f.read(m)
    CT = {5120: np.int8, 5121: np.uint8, 5122: np.int16, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}; NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}
    def acc(i):
        a = j['accessors'][i]; bv = j['bufferViews'][a['bufferView']]; dt = np.dtype(CT[a['componentType']]); nc = NC[a['type']]
        off = bv.get('byteOffset', 0) + a.get('byteOffset', 0); st = bv.get('byteStride', 0)
        if st and st != dt.itemsize * nc: arr = np.frombuffer(bin_, np.uint8, st * a['count'], off).reshape(a['count'], st)[:, :dt.itemsize * nc].copy().view(dt).reshape(a['count'], nc)
        else: arr = np.frombuffer(bin_, dt, a['count'] * nc, off).reshape(a['count'], nc)
        return arr.astype(np.float32) / np.iinfo(dt).max if a.get('normalized') else arr
    p = j['meshes'][0]['primitives'][0]; A = p['attributes']; names = [j['nodes'][k]['name'] for k in j['skins'][0]['joints']]
    return acc(A['POSITION']), acc(A['JOINTS_0']), acc(A['WEIGHTS_0']).astype(np.float32), names
KP, KJ, KW, KN = read_kid(KID)
def weight(*bones): return sum(np.where(KJ == KN.index(b), KW, 0).sum(1) for b in bones)
HZ = -0.03                                                    # de as van het hoofd (x = 0, z = HZ)
def polar(pts2, c, n, pad=0.0, smooth=1):                     # grootste afstand tot c per hoek (n sectoren), gladgestreken
    d = pts2 - np.asarray(c); th = np.arctan2(d[:, 0], d[:, 1]); r = np.hypot(d[:, 0], d[:, 1]); out = np.zeros(n)
    for i in range(n):
        a = -PI + (i + 0.5) * 2 * PI / n; q = np.abs((th - a + PI) % (2 * PI) - PI) < 1.3 * PI / n; out[i] = r[q].max() if q.any() else np.nan
    bad = np.isnan(out)
    if bad.any(): out[bad] = np.interp(np.flatnonzero(bad), np.flatnonzero(~bad), out[~bad], period=n)
    for _ in range(smooth): out = np.maximum(out, (np.roll(out, 1) + out * 2 + np.roll(out, -1)) / 4)
    return out + pad
def polar_at(tab, th):                                        # tabel uit polar() aflezen op hoek th (0 = +z, PI/2 = +x)
    n = len(tab); x = ((th + PI) / (2 * PI) * n - 0.5) % n; i = int(math.floor(x)) % n; f = x - math.floor(x); return tab[i] * (1 - f) + tab[(i + 1) % n] * f
_h = weight('Head') > 0.5
BAND = polar(KP[_h & (KP[:, 1] > 1.36) & (KP[:, 1] < 1.45)][:, [0, 2]], (0, HZ), 24, 0.0, 2)      # omtrek van muts en bril op de hoogte van de band
_f = (weight('LeftFoot', 'LeftToeBase') > 0.5)
_s = KP[_f & (KP[:, 1] < 0.045)][:, [0, 2]]; ZC = (float((_s[:, 0].min() + _s[:, 0].max()) / 2), float((_s[:, 1].min() + _s[:, 1].max()) / 2))   # midden van de linkerzool
ZOOL = polar(_s, ZC, 28, 0.0, 1)
print('zool: midden', np.round(ZC, 3), 'straal', ZOOL.min().round(3), ZOOL.max().round(3), '| band', BAND.min().round(3), BAND.max().round(3))

# ---------- vormen bouwen (alles in de assen van het spel: y omhoog; Blender krijgt (x, -z, y)) ----------
class Vorm:
    def __init__(s): s.v = []; s.f = []; s.m = []; s.mats = []
    def _mat(s, name):
        if name not in s.mats: s.mats.append(name)
        return s.mats.index(name)
    def grid(s, rows, mat, closed_u=True, closed_v=False, caps=False):
        """rijen van evenveel punten; closed_u = elke rij is een ring. caps = de eerste en de laatste ring dichtmaken."""
        b = len(s.v); nr = len(rows); nc = len(rows[0]); k = s._mat(mat)
        for r in rows: s.v += [tuple(float(c) for c in p) for p in r]
        for i in range(nr if closed_v else nr - 1):
            for jx in range(nc if closed_u else nc - 1):
                s.f.append((b + i * nc + jx, b + i * nc + (jx + 1) % nc, b + ((i + 1) % nr) * nc + (jx + 1) % nc, b + ((i + 1) % nr) * nc + jx)); s.m.append(k)
        if caps:
            s.f.append(tuple(b + jx for jx in range(nc))); s.m.append(k); s.f.append(tuple(b + (nr - 1) * nc + jx for jx in range(nc))); s.m.append(k)
        return b
    def face(s, pts, mat): b = len(s.v); s.v += [tuple(float(c) for c in p) for p in pts]; s.f.append(tuple(range(b, b + len(pts)))); s.m.append(s._mat(mat))
    def quads(s, idx, mat): s.f += [tuple(q) for q in idx]; s.m += [s._mat(mat)] * len(idx)

def nrm(v): v = np.asarray(v, float); return v / (np.linalg.norm(v) + 1e-12)
def sweep(v, path, prof, mat, scale=None, up=(1, 0, 0), caps=True):
    """profiel (u, w) langs een pad: u langs `up` × raaklijn... voor paden in het zy-vlak is u = x (opzij) en w = haaks op het pad, in het vlak."""
    path = np.asarray(path, float); n = len(path); rows = []
    for i in range(n):
        t = nrm(path[min(i + 1, n - 1)] - path[max(i - 1, 0)]); u = nrm(np.asarray(up, float) - t * np.dot(up, t)); w = np.cross(t, u); s = 1 if scale is None else scale[i]
        s = (s, s) if np.isscalar(s) else s
        rows.append([path[i] + u * a * s[0] + w * b * s[1] for a, b in prof])
    return v.grid(rows, mat, closed_u=True, caps=caps)
def circle(r, n, squash=1.0): return [(r * math.cos(2 * PI * i / n), r * squash * math.sin(2 * PI * i / n)) for i in range(n)]
def rrect(w, h, r, k=2):                                      # afgeronde rechthoek, breed w (u), hoog h (w-as), hoekstraal r
    pts = []
    for cx, cy, a0 in [(w / 2 - r, h / 2 - r, 0), (-w / 2 + r, h / 2 - r, 90), (-w / 2 + r, -h / 2 + r, 180), (w / 2 - r, -h / 2 + r, 270)]:
        for i in range(k + 1): a = math.radians(a0 + 90 * i / k); pts.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    return pts
def tube(v, pts, r, mat, sides=6, scale=None, up=(1, 0, 0)): return sweep(v, pts, circle(r, sides), mat, scale, up)
def spline(pts, n):                                            # vloeiende lijn door de punten (Catmull-Rom), n stukjes per segment
    P = np.asarray(pts, float); P = np.vstack([P[0] * 2 - P[1], P, P[-1] * 2 - P[-2]]); out = []
    for i in range(1, len(P) - 2):
        for k in range(n):
            t = k / n; out.append(0.5 * ((2 * P[i]) + (-P[i - 1] + P[i + 1]) * t + (2 * P[i - 1] - 5 * P[i] + 4 * P[i + 1] - P[i + 2]) * t * t + (-P[i - 1] + 3 * P[i] - 3 * P[i + 1] + P[i + 2]) * t ** 3))
    out.append(P[-2]); return np.array(out)
def arc(c, r, a0, a1, n):                                      # boog in het zy-vlak: hoek 0 = naar achter (+z), 90 = omhoog
    return [(0, c[1] + r * math.sin(math.radians(a0 + (a1 - a0) * i / n)), c[0] + r * math.cos(math.radians(a0 + (a1 - a0) * i / n))) for i in range(n + 1)]
def at_x(path, x): return [(x, p[1], p[2]) for p in path]
def smooth(t): t = min(1.0, max(0.0, t)); return t * t * (3 - 2 * t)

MATS = {}
def mat(name):
    if name not in MATS: MATS[name] = bpy.data.materials.new(name)
    return MATS[name]
def obj(name, v, sharp=38, bevel=0.0, subdiv=0):
    me = bpy.data.meshes.new(name); me.from_pydata([(p[0], -p[2], p[1]) for p in v.v], [], v.f); me.update()
    for mn in v.mats: me.materials.append(mat(mn))
    for p, k in zip(me.polygons, v.m): p.material_index = k
    bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=0.0004); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o); bpy.context.view_layer.objects.active = o
    if bevel: md = o.modifiers.new('b', 'BEVEL'); md.width = bevel; md.segments = 2; md.limit_method = 'ANGLE'; md.angle_limit = math.radians(40); bpy.ops.object.modifier_apply(modifier='b')
    if subdiv: md = o.modifiers.new('s', 'SUBSURF'); md.levels = subdiv; bpy.ops.object.modifier_apply(modifier='s')
    me = o.data; me.shade_smooth(); me.set_sharp_from_angle(angle=math.radians(sharp)); return o
def join(name, objs):
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    if len(objs) > 1: bpy.ops.object.join()
    o = bpy.context.view_layer.objects.active; o.name = name; o.data.name = name; return o
PARTS = []

# ---------- de glijder van de houten slee (gemeten in slee.glb): onderkant en krul vooraan ----------
GROND = -0.057
def rocker(z): return GROND + 0.038 * max(0.0, (abs(z + 0.2) - 0.1) / 0.8) ** 2        # de glijder is licht gebogen: voor en achter iets van de sneeuw
def runner_path(z_rear, kick=0.0, n=26, curl=(0.80, 0.19, 250)):
    """onderlangs van achter naar voor en dan de krul omhoog; curl = (z van het middelpunt naar voren, straal, tot welke hoek)"""
    cz, cr, a1 = curl; zs = np.linspace(z_rear, -cz, n); pts = [(0, rocker(z) + kick * smooth((z - (z_rear - 0.16)) / 0.16) ** 2, z) for z in zs]
    cy = rocker(-cz) + cr
    pts += [(0, cy + cr * math.sin(math.radians(a)), -cz + cr * math.cos(math.radians(a))) for a in np.linspace(270, a1, max(3, int(abs(a1 - 270) / 12)) + 1)[1:]]   # 270 = recht naar beneden; verder = naar voren en omhoog
    return pts

# ================= slee1: Gladde glijders = bobkuip op lange chromen glijders =================
def slee1():
    parts = []
    # kuip: doorsneden van neus tot staart. half = halve breedte, bot = onderkant, top = bovenkant
    Z = np.concatenate([np.linspace(-1.035, -1.0, 2), np.linspace(-0.96, -0.56, 9), np.linspace(-0.48, 0.52, 6), np.linspace(0.58, 0.78, 6)]); rows = []
    for z in Z:
        tn = smooth((-0.52 - z) / 0.5)                      # 0 = romp, 1 = neuspunt
        tt = smooth((z - 0.5) / 0.3)                        # staart
        half = 0.262 - 0.125 * tn ** 2 - 0.04 * tt; bot = 0.0 + 0.11 * tn ** 1.6 + 0.035 * tt; top = 0.296 - 0.07 * tn ** 1.4 + 0.075 * tt ** 1.5
        if z < -1.0: half *= 0.62; bot += 0.035; top -= 0.035
        ring = []; n = 22
        for i in range(n):                                   # superellips: vlakke bodem, ronde flanken
            a = 2 * PI * i / n; ca, sa = math.cos(a), math.sin(a); e = 0.55
            ring.append((half * math.copysign(abs(ca) ** e, ca), (top + bot) / 2 + (top - bot) / 2 * math.copysign(abs(sa) ** e, sa), z))
        rows.append(ring)
    v = Vorm(); v.grid(rows, 'TintLak', closed_u=True, caps=True); parts.append(obj('kuip', v, sharp=50))
    # zitkussen bovenop (donker schuim), net onder waar het kind zit
    v = Vorm(); sweep(v, [(0, 0.297, -0.5), (0, 0.297, 0.5)], rrect(0.40, 0.03, 0.012), 'Schuim', up=(1, 0, 0)); parts.append(obj('kussen', v, bevel=0.004))
    # chromen glijders: lang, met een opstaande staart en een krul tot tegen de neus
    for sx in (-1, 1):
        path = at_x(runner_path(0.98, kick=0.07, curl=(0.82, 0.15, 205)), sx * 0.25); n = len(path)
        sc = [0.35 + 0.65 * smooth(i / 3) for i in range(n)]; sc[-1] = 0.5; sc[-2] = 0.8
        v = Vorm(); sweep(v, path, rrect(0.046, 0.036, 0.013), 'Chroom', scale=sc); parts.append(obj('glijder', v, sharp=60))
        for z in (-0.5, 0.0, 0.5):                             # steunen tussen glijder en kuip
            v = Vorm(); tube(v, [(sx * 0.25, rocker(z) + 0.02, z), (sx * 0.228, 0.07, z)], 0.014, 'Chroom', 6, up=(0, 0, 1)); parts.append(obj('steun', v))
    # stuurbeugel op de neus: hier zit het touw vast (±0,25; 0,34; -0,86)
    v = Vorm(); tube(v, [(-0.285, 0.342, -0.86), (0.285, 0.342, -0.86)], 0.014, 'Chroom', 8, up=(0, 1, 0))
    for sx in (-1, 1):
        tube(v, [(sx * 0.13, 0.19, -0.80), (sx * 0.15, 0.342, -0.86)], 0.011, 'Chroom', 6, up=(1, 0, 0))
        sweep(v, [(sx * 0.27, 0.342, -0.86), (sx * 0.30, 0.342, -0.86)], circle(0.02, 8), 'Rubber', up=(0, 1, 0))
    parts.append(obj('beugel', v))
    return join('slee1', parts)

# ================= slee2: Brede latten = twee brede ski's onder de houten slee =================
def slee2():
    parts = []
    for sx in (-1, 1):
        zs = np.linspace(0.84, -0.74, 22); path = [(0, rocker(z) + 0.012 + 0.045 * smooth((z - 0.66) / 0.18) ** 2, z) for z in zs]
        path += [(0, rocker(-0.74) + 0.012 + 0.125 * (1 - math.cos(a)), -0.74 - 0.125 * math.sin(a) * 1.9) for a in np.linspace(0, 1.25, 9)[1:]]   # de punt krult omhoog
        path = at_x(path, sx * 0.252); n = len(path)
        sc = [(1.0, 1.0)] * n
        for i in range(4): sc[n - 1 - i] = (0.42 + 0.58 * smooth(i / 3.5), 0.8 + 0.2 * i / 3)        # punt loopt smal toe
        sc[0] = (0.8, 0.9)
        v = Vorm(); sweep(v, path, rrect(0.165, 0.026, 0.009, 1), 'TintSki', scale=sc); parts.append(obj('ski', v, sharp=50))
        for z in (-0.46, 0.44):                                # klossen waar de poten van de slee op de ski staan
            v = Vorm(); sweep(v, [(sx * 0.252, rocker(z) + 0.027, z - 0.07), (sx * 0.252, rocker(z) + 0.027, z + 0.07)], rrect(0.10, 0.022, 0.006), 'Staal', up=(1, 0, 0)); parts.append(obj('klos', v, bevel=0.003))
    return join('slee2', parts)

# ================= slee3: Lichte slee = dun buisframe met een stoffen zit =================
def slee3():
    parts = []; R = 0.0115; ZY = 0.302
    for sx in (-1, 1):
        low = runner_path(0.5, n=14, curl=(0.80, 0.19, 262 - 180 + 180))      # onderlangs en de krul rond tot bovenaan
        low = [(0, rocker(z), z) for z in np.linspace(0.5, -0.80, 14)]
        cy = rocker(-0.80) + 0.19
        curl = [(0, cy + 0.19 * math.sin(math.radians(a)), -0.80 - 0.19 * math.cos(math.radians(a)) * -1 * -1) for a in []]
        front = [(0, cy - 0.19 * math.cos(math.radians(a)), -0.80 - 0.19 * math.sin(math.radians(a))) for a in np.linspace(0, 165, 12)[1:]]   # 0 = onder, 90 = voorste punt, 180 = boven
        top = [(0, ZY + 0.035 * (1 - smooth((z + 0.80) / 0.28)), z) for z in np.linspace(-0.74, 0.50, 12)]                                      # zitbuis: vooraan iets hoger (de krul)
        rear = [(0, ZY - 0.115 * (1 - math.cos(math.radians(a))) , 0.50 + 0.115 * math.sin(math.radians(a))) for a in np.linspace(0, 90, 6)[1:]] # bocht naar beneden
        rear += [(0, y, 0.615) for y in np.linspace(ZY - 0.115, rocker(0.5) + 0.115, 3)[1:]]
        rear += [(0, rocker(0.5) + 0.115 * (1 - math.sin(math.radians(a))), 0.50 + 0.115 * math.cos(math.radians(a))) for a in np.linspace(0, 90, 6)[1:-1]]
        loop = low + front + top + rear
        P = np.array(at_x(loop, sx * 0.25)); n = len(P); rows = []
        for i in range(n):                                     # gesloten lus: raaklijn over de naad heen
            t = nrm(P[(i + 1) % n] - P[i - 1]); u = np.array([1.0, 0, 0]); w = np.cross(t, u); rows.append([P[i] + u * a + w * b for a, b in circle(R, 6)])
        v = Vorm(); v.grid(rows, 'Alu', closed_u=True, closed_v=True); parts.append(obj('lus', v, sharp=60))
        v = Vorm(); tube(v, [(sx * 0.25, rocker(-0.12) + 0.005, -0.12), (sx * 0.25, ZY, 0.02)], R * 0.9, 'Alu', 6, up=(1, 0, 0)); parts.append(obj('schoor', v))
        v = Vorm(); sweep(v, [(sx * 0.25, 0.338, -0.905), (sx * 0.25, 0.338, -0.80)], circle(0.017, 8), 'Rubber', up=(1, 0, 0)); parts.append(obj('greep', v))
    for (y, z, r) in [(0.3385, -0.86, R), (ZY - 0.03, -0.50, R * 0.9), (ZY - 0.03, 0.53, R * 0.9), (rocker(0.2) + 0.012, 0.2, R * 0.8), (rocker(-0.55) + 0.012, -0.55, R * 0.8)]:
        v = Vorm(); tube(v, [(-0.25, y, z), (0.25, y, z)], r, 'Alu', 6, up=(0, 1, 0)); parts.append(obj('dwars', v))
    # stoffen zit: strak tussen de twee buizen, in het midden een beetje doorgezakt, om de buizen geslagen
    nx, nz = 11, 9; rows = []
    for k in range(nz):
        z = -0.50 + 1.03 * k / (nz - 1); ring = []
        for i in range(nx): x = -0.262 + 0.524 * i / (nx - 1); e = abs(x) / 0.262; ring.append((x, ZY + R + 0.004 - 0.016 * (1 - e ** 2.2) - (0.012 if e > 0.99 else 0), z))
        for i in reversed(range(nx)): x = -0.262 + 0.524 * i / (nx - 1); e = abs(x) / 0.262; ring.append((x, ZY + R - 0.006 - 0.016 * (1 - e ** 2.2) - (0.018 if e > 0.99 else 0), z))
        rows.append(ring)
    v = Vorm(); v.grid(rows, 'TintStof', closed_u=True, caps=True); parts.append(obj('zit', v, sharp=50))
    return join('slee3', parts)

# ================= helmen: schaal rond het hoofd (muts en haar bovenaan haalt het spel weg) =================
HC = np.array([0.0, 1.44, -0.035])
def helm(kind):
    aero = kind == 'aero'; parts = []
    def rim_y(th):                                            # onderrand: boven de bril open, opzij over de oren, achter in de nek
        a = abs(th); f = smooth((math.degrees(a) - 46) / 30); back = smooth((math.degrees(a) - 115) / 45)
        side = 1.305 if aero else 1.268                        # de crashhelm heeft wangstukken: daar begint de kinbeugel
        return 1.492 * (1 - f) + (side + ((0.03 if aero else 0.012) * back)) * f
    def r_out(d, pad=0.0):
        ax, ayu, ayd, azf, azb = 0.235 + pad, 0.2 + pad, 0.62, 0.25 + pad, 0.24 + pad
        ay = ayu if d[1] > 0 else ayd; az = azf if d[2] > 0 else azb
        r = 1 / math.sqrt((d[0] / ax) ** 2 + (d[1] / ay) ** 2 + (d[2] / az) ** 2)
        if aero and pad == 0:                                  # staart: druppel naar achteren, iets naar beneden
            ta = nrm([0, -0.13, -1]); ang = math.degrees(math.acos(max(-1, min(1, float(np.dot(d, ta)))))); r *= 1 + 1.05 * math.exp(-(ang / 23) ** 2) + 0.12 * math.exp(-(ang / 52) ** 2)
        elif pad == 0 and d[2] > 0.25 and d[1] < 0.45: r *= 1 + 0.03 * smooth((d[2] - 0.25) / 0.4) * smooth((0.45 - d[1]) / 0.3)       # klein klepje vooraan
        return r
    NT, NP = 32, 10
    def surface(pad):
        rows = []
        for i in range(NP + 1):
            ring = []
            for k in range(NT):
                th = -PI + 2 * PI * k / NT; yr = rim_y(th)
                lo, hi = 0.05, PI * 0.95                        # tot welke hoek vanaf de top loopt deze meridiaan (waar y de rand raakt)
                for _ in range(26):
                    md = (lo + hi) / 2; d = np.array([math.sin(md) * math.sin(th), math.cos(md), math.sin(md) * math.cos(th)])
                    if HC[1] + r_out(d, pad) * d[1] > yr: lo = md
                    else: hi = md
                ph = 0.05 + (lo - 0.05) * (i / NP) ** 0.9; d = np.array([math.sin(ph) * math.sin(th), math.cos(ph), math.sin(ph) * math.cos(th)])
                ring.append(HC + r_out(d, pad) * d)
            rows.append(ring)
        return rows
    TH = 'TintHelmA' if aero else 'TintHelm'; v = Vorm(); o = v.grid(surface(0.0), TH, closed_u=True); n1 = len(v.v); i_ = v.grid(surface(-0.02), 'Voering', closed_u=True)
    v.quads([(o + NP * NT + k, o + NP * NT + (k + 1) % NT, i_ + NP * NT + (k + 1) % NT, i_ + NP * NT + k) for k in range(NT)], 'Rubber')
    v.quads([tuple(o + k for k in range(NT))], TH); v.quads([tuple(i_ + k for k in range(NT))], 'Voering')
    parts.append(obj('schaal', v, sharp=55))
    if not aero:
        # kinbeugel: van oor tot oor voor de kin langs
        pts = []
        for a in np.linspace(-98, 98, 17):
            ar = math.radians(a); e = abs(a) / 98; r = 0.27 - 0.064 * e ** 2.5; pts.append((r * math.sin(ar), 1.207 + 0.075 * e ** 2.2, HC[2] + 0.005 + r * math.cos(ar)))
        sc = [(1.0, 1.0 + 0.9 * (abs(i - 8) / 8) ** 2.5) for i in range(17)]
        v = Vorm(); sweep(v, pts, rrect(0.03, 0.05, 0.012), 'TintHelm', scale=sc, up=(0, 1, 0)); parts.append(obj('kin', v, sharp=60))
    return join('hoofd1' if aero else 'hoofd2', parts)

# ================= hoofd3: Skibril = grote bril met spiegelglas, brede band rond de muts =================
def bril():
    parts = []; RG, ZG, YC = 0.252, -0.012, 1.394; HW, HH = math.radians(57), 0.088
    def P(a, y, r=RG): return (r * math.sin(a), y, ZG + r * math.cos(a))
    def edge(n, k):                                           # omtrek van de bril (superellips op de cilinder), k = schaal; onderaan in het midden een neusuitsnede
        out = []
        for i in range(n):
            t = 2 * PI * i / n; ca, sa = math.cos(t), math.sin(t); e = 0.5; a = HW * k * math.copysign(abs(ca) ** e, ca); y = HH * k * math.copysign(abs(sa) ** e, sa)
            if sa < 0: y += 0.03 * math.exp(-(a / math.radians(13)) ** 2) * (-sa)
            out.append((a, YC + y))
        return out
    N = 28
    # montuur: ring rond het glas, loopt naar achter tot tegen het gezicht
    v = Vorm(); rows = [[P(a, y, RG + 0.004) for a, y in edge(N, 0.84)], [P(a, y, RG + 0.012) for a, y in edge(N, 0.93)], [P(a, y, RG + 0.006) for a, y in edge(N, 1.02)], [P(a, y, RG - 0.05) for a, y in edge(N, 1.0)], [P(a, y, RG - 0.05) for a, y in edge(N, 0.8)]]
    v.grid(rows, 'Montuur', closed_u=True); v.quads([tuple(reversed(range(N)))], 'Montuur'); v.quads([tuple(4 * N + k for k in range(N))], 'Montuur'); parts.append(obj('montuur', v, sharp=45, subdiv=1))
    # glas: bol naar voren
    v = Vorm(); rows = []
    for s in (0.001, 0.3, 0.55, 0.75, 0.9, 1.0):
        rows.append([P(a * s / 0.84 * 0.84, YC + (y - YC) * s, RG + 0.004 + 0.011 * (1 - s ** 2)) for a, y in edge(N, 0.86)])
    v.grid(rows, 'Glas', closed_u=True); v.quads([tuple(reversed(range(N)))], 'Glas'); parts.append(obj('glas', v, sharp=70))
    # band: rond de muts, breed en gestreept
    rows = []; NB = 40
    for k in range(NB + 1):
        th = HW * 0.96 + (2 * PI - 2 * HW * 0.96) * k / NB; rr = polar_at(BAND, (th + PI) % (2 * PI) - PI) + 0.011; near = min(k, NB - k) / 4.0
        rr = rr * smooth(near) + (RG - 0.02) * (1 - smooth(near))          # bij de bril sluit de band aan op het montuur
        c, s_ = math.sin(th), math.cos(th); ring = []
        fl = 1 + 0.55 * (1 - smooth(near * 1.3))
        for (dr, dy) in [(0.0, 0.034), (0.006, 0.03), (0.006, -0.03), (0.0, -0.034)]: ring.append(((rr + dr) * c, 1.398 + dy * fl, HZ + (rr + dr) * s_))
        rows.append(ring)
    v = Vorm(); v.grid(rows, 'Band', closed_u=True, caps=True); parts.append(obj('band', v, sharp=50))
    return join('hoofd3', parts)

# ================= boots (linkervoet; het spel spiegelt voor rechts) =================
def zool_ring(pad, y, n=28): return [(ZC[0] + (ZOOL[i] + pad) * math.sin(-PI + (i + 0.5) * 2 * PI / n), y, ZC[1] + (ZOOL[i] + pad) * math.cos(-PI + (i + 0.5) * 2 * PI / n)) for i in range(n)]
def hak(mat_, pad, y0, y1, breed=105, dik=0.008):             # kap rond de hak
    v = Vorm(); n = 28; idx = [i for i in range(n) if abs(abs(-PI + (i + 0.5) * 2 * PI / n) - PI) < math.radians(breed)]
    idx = sorted(idx, key=lambda i: ((-PI + (i + 0.5) * 2 * PI / n) + 2 * PI) % (2 * PI)); rows = []
    for i in idx:
        a = -PI + (i + 0.5) * 2 * PI / n; e = abs(abs(a) - PI) / math.radians(breed); top = y1 - (y1 - y0) * 0.55 * e ** 2
        def p(r, y): return (ZC[0] + r * math.sin(a), y, ZC[1] + r * math.cos(a))
        r0 = ZOOL[i] + pad; rows.append([p(r0, y0), p(r0 + dik, y0), p(r0 + dik, top), p(r0, top)])
    v.grid(rows, mat_, closed_u=True, caps=True); return obj('hak', v, sharp=50)
def boot(kind):
    parts = []
    if kind == 1:   # Stuurboots: dunne zool in blauwgroen, hakkap en een vin
        v = Vorm(); v.grid([zool_ring(0.002, -0.006), zool_ring(0.006, 0.004), zool_ring(0.005, 0.03)], 'Teal', closed_u=True, caps=True); parts.append(obj('zool', v, sharp=50))
        parts.append(hak('Teal', 0.004, 0.02, 0.125))
        zb = ZC[1] - polar_at(ZOOL, PI) - 0.01; v = Vorm()                # vin: gele bliksemschicht achter de hak
        prof = [(0.014, 0.012), (0.012, 0.16), (-0.10, 0.2), (-0.045, 0.115), (-0.085, 0.105), (-0.03, 0.02)]   # (naar achter, hoogte)
        L = [(ZC[0] - 0.006, y, zb + dz) for dz, y in prof]; Rr = [(ZC[0] + 0.006, y, zb + dz) for dz, y in prof]; k = len(prof)
        v.face(L, 'Geel'); v.face(Rr[::-1], 'Geel')
        for i in range(k): v.face([L[(i + 1) % k], L[i], Rr[i], Rr[(i + 1) % k]], 'Geel')
        parts.append(obj('vin', v, sharp=30))
    elif kind == 2:  # Remboots: dikke rode zool met profiel en een metalen hakplaat
        v = Vorm(); v.grid([zool_ring(0.004, -0.045), zool_ring(0.017, -0.036), zool_ring(0.019, 0.012), zool_ring(0.012, 0.034)], 'RoodZool', closed_u=True, caps=True); parts.append(obj('zool', v, sharp=45))
        parts.append(hak('Alu', 0.008, 0.012, 0.115, breed=80, dik=0.007))
    else:            # Spikeboots: zwarte zool met oranje rand en metalen pinnen
        v = Vorm(); v.grid([zool_ring(0.004, -0.014), zool_ring(0.011, -0.006), zool_ring(0.011, 0.016)], 'Rubber', closed_u=True, caps=True)
        v.grid([zool_ring(0.0125, 0.012), zool_ring(0.0125, 0.03), zool_ring(0.006, 0.034)], 'Oranje', closed_u=True, caps=True); parts.append(obj('zool', v, sharp=50))
        v = Vorm()
        for i in range(0, 28, 3):
            for f in (0.78,) if i % 2 else (0.78, 0.36):
                a = -PI + (i + 0.5) * 2 * PI / 28; c = (ZC[0] + ZOOL[i] * f * math.sin(a), -0.013, ZC[1] + ZOOL[i] * f * math.cos(a))
                v.grid([[(c[0] + r * math.cos(t), y, c[2] + r * math.sin(t)) for t in np.linspace(0, 2 * PI, 6, endpoint=False)] for r, y in ((0.0085, -0.012), (0.006, -0.024), (0.0012, -0.043))], 'Staal', closed_u=True, caps=True)
        parts.append(obj('pinnen', v, sharp=40))
        parts.append(hak('Oranje', 0.004, 0.03, 0.10, breed=70, dik=0.006))
    return join('boot%d' % kind, parts)

PARTS = [slee1(), slee2(), slee3(), helm('aero'), helm('rond'), bril(), boot(1), boot(2), boot(3)]
for o in PARTS: print(o.name, len(o.data.polygons), 'vlakken', sum(len(p.vertices) - 2 for p in o.data.polygons), 'driehoeken', [m.name for m in o.data.materials])
if VORM:
    bpy.ops.object.select_all(action='SELECT')
    bpy.ops.export_scene.gltf(filepath=f'{OUT}/onderdelen_vorm.glb', export_format='GLB', use_selection=True, export_materials='EXPORT', export_tangents=False, export_apply=True, export_image_format='NONE')
    print('vorm klaar'); sys.exit(0)
exec(open(__file__.replace('onderdelen.py', 'onderdelen_bak.py')).read())
