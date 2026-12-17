# Blender (bpy, zonder scherm): het kerstmanpak voor het mannetje (17 dec 2026), naar het goedgekeurde beeld (baard met krulsnor).
#   kmuts  = rode kerstmuts met witte bontrand en bol, plooit naar achter (hangt aan Head)
#   kbaard = witte baard van oor tot oor met een krulsnor; de mond blijft vrij (hangt aan Head)
#   kriem  = zwarte riem met gouden gesp rond het middel (hangt aan Spine02)
#   kmouwL / kmouwR = witte bontrand om de pols (hangen aan LeftForeArm / RightForeArm)
# Zelfde werkwijze en assen als onderdelen.py (waaruit de hulpstukken komen): rusthouding van het kind, kijkt naar +Z, y omhoog, links = +X.
# Het spel laat de baard en de punt van de muts wapperen (gear3d.js); daarvoor tellen de hoogte en de diepte van elk punt in de rusthouding.
# Gebruik: python3 tools3d/blender/kerst.py -- docs/assets/kid2_hi.glb <uitmap> [vorm]   en dan   node tools3d/onderdelen.mjs <uitmap> docs/assets kerst
import sys, math
_src = open(__file__.replace('kerst.py', 'onderdelen.py')).read()
exec(_src[:_src.index('# ---------- de glijder van de houten slee')])      # inlezen, opmeten, Vorm, sweep, obj, join ...
NAAM, BAKSIZE = 'kerst', 1024
import bpy, bmesh, numpy as np

def dom_bone():
    return np.array(KN)[KJ[np.arange(len(KJ)), KW.argmax(1)]]
DOM = dom_bone()
ARM = np.array([('Arm' in b or 'Hand' in b or 'Shoulder' in b) for b in DOM])
def slab(y, half=0.012, body=True):
    q = (KP[:, 1] > y - half) & (KP[:, 1] < y + half)
    if body: q &= ~ARM
    return KP[q]
NA = 48
def ang(i): return -PI + (i + 0.5) * 2 * PI / NA            # 0 = voor (+z), PI/2 = links (+x)
RT = {}
def R(y, th):                                                  # straal van het kind rond de as (0, HZ) op hoogte y, hoek th
    k = round(y / 0.01) * 0.01
    for yy in (k - 0.01, k, k + 0.01):
        yy = round(yy, 2)
        if yy not in RT:
            s = slab(yy); RT[yy] = polar(s[:, [0, 2]], (0, HZ), NA, 0.0, 1) if len(s) > 12 else None
    lo, hi = round(math.floor(y / 0.01) * 0.01, 2), round(math.floor(y / 0.01) * 0.01 + 0.01, 2)
    for yy in (lo, hi):
        if yy not in RT: s = slab(yy); RT[yy] = polar(s[:, [0, 2]], (0, HZ), NA, 0.0, 1) if len(s) > 12 else None
    a, b = RT[lo], RT[hi]; f = (y - lo) / 0.01
    if a is None: a = b
    if b is None: b = a
    return polar_at(a, th) * (1 - f) + polar_at(b, th) * f
def onface(y, th, r): return (r * math.sin(th), y, HZ + r * math.cos(th))

def fluff(o, strength, scale, sub=1):
    bpy.context.view_layer.objects.active = o
    if sub: md = o.modifiers.new('s', 'SUBSURF'); md.levels = sub; bpy.ops.object.modifier_apply(modifier='s')
    t = bpy.data.textures.new('wolk', 'CLOUDS'); t.noise_scale = scale; t.noise_depth = 2
    md = o.modifiers.new('d', 'DISPLACE'); md.texture = t; md.strength = strength; md.mid_level = 0.5; md.texture_coords = 'LOCAL'; bpy.ops.object.modifier_apply(modifier='d')
    o.data.shade_smooth(); return o

# ================= kerstmuts =================
HC = np.array([0.0, 1.44, -0.035])
def r_ell(d, pad):                                             # de bol van de helm (onderdelen.py): daar zit het hele hoofd binnen
    ax, ay, az = 0.235 + pad, 0.2 + pad, (0.25 if d[2] > 0 else 0.24) + pad
    if d[1] < 0: ay = 0.62
    return 1 / math.sqrt((d[0] / ax) ** 2 + (d[1] / ay) ** 2 + (d[2] / az) ** 2)
def rim_y(th): return 1.345 + 0.125 * ((1 + math.cos(th)) / 2) ** 0.85   # voor 1,47 (net boven de bril), opzij 1,41, achter 1,345 (over het haar)
def dome_pt(th, ph, pad):
    d = np.array([math.sin(ph) * math.sin(th), math.cos(ph), math.sin(ph) * math.cos(th)]); return HC + r_ell(d, pad) * d
def ph_rim(th, pad):
    lo, hi = 0.05, PI * 0.95
    for _ in range(30):
        md = (lo + hi) / 2
        if dome_pt(th, md, pad)[1] > rim_y(th): lo = md
        else: hi = md
    return lo
def rot_to(a, b):                                              # draaimatrix die richting a op b legt
    a = nrm(a); b = nrm(b); v = np.cross(a, b); c = float(np.dot(a, b))
    if np.linalg.norm(v) < 1e-9: return np.eye(3)
    vx = np.array([[0, -v[2], v[1]], [v[2], 0, -v[0]], [-v[1], v[0], 0]]); return np.eye(3) + vx + vx @ vx * (1 / (1 + c))
def kmuts():
    parts = []; NT_ = 32; PAD = 0.016; PH_TOP = 0.5
    ths = [-PI + 2 * PI * k / NT_ for k in range(NT_)]
    ring0 = np.array([dome_pt(th, ph_rim(th, PAD), PAD) for th in ths]); c0 = ring0.mean(0); rows = [list(ring0)]
    sp = spline([c0, c0 + (0.0, 0.13, -0.015), (-0.01, 1.745, -0.10), (-0.03, 1.73, -0.235), (-0.05, 1.635, -0.335), (-0.06, 1.525, -0.37)], 4)   # recht omhoog, dan plooit de punt naar achter en zakt
    L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(sp, axis=0), axis=1))]); L /= L[-1]
    up0 = nrm(sp[1] - sp[0])
    for k in range(1, len(sp)):
        t = L[k]; s = 0.07 + 0.93 * (1 - t) ** 1.25 * (1 + 0.12 * math.sin(PI * min(1, t / 0.35))); tg = nrm(sp[min(k + 1, len(sp) - 1)] - sp[k - 1]); Rm = rot_to(up0, tg)
        rows.append([sp[k] + Rm @ ((p - c0) * s) for p in ring0])
    v = Vorm(); v.grid(rows, 'KerstRood', closed_u=True); v.quads([tuple(len(v.v) - NT_ + k for k in reversed(range(NT_)))], 'KerstRood')
    parts.append(fluff(obj('muts', v, sharp=80), 0.006, 0.06, 0))
    # bontrand: dikke ring over de rand
    rim = [dome_pt(th, ph_rim(th, PAD) - 0.02, PAD + 0.01) for th in ths]
    rim = np.array(rim + [rim[0]]); prof = circle(0.03, 10, 0.85)
    P_ = rim; n = len(P_) - 1; rws = []
    for i in range(n):
        t = nrm(P_[(i + 1) % n] - P_[i - 1]); out = nrm(np.array([P_[i][0], 0, P_[i][2] - HC[2]])); w = np.cross(t, out)
        rws.append([P_[i] + out * a + w * b for a, b in prof])
    v = Vorm(); v.grid(rws, 'Bont', closed_u=True, closed_v=True); parts.append(fluff(obj('rand', v, sharp=80), 0.016, 0.03, 0))
    # bol
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3, radius=0.058, location=(sp[-1][0], -sp[-1][2], sp[-1][1] - 0.02))
    bol = bpy.context.active_object; bol.data.materials.append(mat('Bont')); bpy.ops.object.transform_apply(location=True)
    parts.append(fluff(bol, 0.022, 0.025, 0))
    return join('kmuts', parts)

# ================= baard met krulsnor =================
def kbaard():
    parts = []; TH = np.radians(np.linspace(-112, 112, 33)); NV = 16
    def top(th): a = abs(math.degrees(th)); return 1.245 + 0.06 * smooth((a - 14) / 26) + 0.035 * smooth((a - 70) / 40)   # mond vrij, wangen tot onder de bril, bakkebaarden
    def bot(th): a = abs(math.degrees(th)) / 112; return 1.045 + 0.17 * a ** 1.35
    outer, inner = [], []
    for j in range(NV):
        v_ = j / (NV - 1); ro, ri = [], []
        for th in TH:
            y = top(th) * (1 - v_) + bot(th) * v_; a = abs(math.degrees(th)) / 112
            base = R(y, th) if y > 1.08 else R(1.08, th)
            th_k = (0.02 + 0.05 * math.sin(PI * min(1, v_ * 1.1)) * (1 - 0.5 * a) + 0.01 * math.sin(th * 9 + v_ * 3) * (0.3 + v_)) * (1 - a ** 4) * (0.35 + 0.65 * smooth(v_ / 0.12)) + 0.003
            if y < 1.2: base = max(base, R(1.2, th) * (1 - (1.2 - y) * 0.6))
            ro.append(onface(y, th, base + th_k)); ri.append(onface(y, th, base - 0.012))
        outer.append(ro); inner.append(ri)
    rows = outer + inner[::-1]                                  # gesloten schil: buiten van boven naar onder, binnen terug naar boven
    v = Vorm(); v.grid([list(r) for r in np.array(rows).transpose(1, 0, 2)], 'Bont', closed_u=True, caps=True)
    parts.append(fluff(obj('baard', v, sharp=80), 0.018, 0.035, 0))
    # krulsnor: van onder de neus naar opzij, de einden krullen omhoog
    for sx in (-1, 1):
        pts = []
        for k in range(12):
            t = k / 11; a = math.radians(4 + 42 * t); y = 1.29 - 0.018 * math.sin(PI * t * 0.9) + 0.045 * smooth((t - 0.6) / 0.4) ** 1.5
            pts.append(onface(y, sx * a, R(min(1.33, max(1.25, y)), sx * a) + 0.022 - 0.01 * t))
        sc = [0.55 + 0.45 * math.sin(PI * min(1, 0.15 + t * 0.9)) for t in np.linspace(0, 1, 12)]; sc[-1] = 0.25
        v = Vorm(); tube(v, pts, 0.026, 'Bont', 10, scale=sc, up=(0, 1, 0)); parts.append(fluff(obj('snor', v, sharp=80), 0.008, 0.02, 0))
    return join('kbaard', parts)

# ================= riem met gesp =================
def kriem():
    parts = []; Y = 0.905; NR = 40; rws = []
    for i in range(NR):
        th = -PI + 2 * PI * i / NR; r = max(R(Y - 0.02, th), R(Y, th), R(Y + 0.02, th)) + 0.004
        rws.append([onface(Y + dy, th, r + dr) for dr, dy in ((0.0, 0.03), (0.012, 0.028), (0.012, -0.028), (0.0, -0.03))])
    v = Vorm(); v.grid(rws, 'Riem', closed_u=False, closed_v=True); parts.append(obj('riem', v, sharp=50))
    r0 = R(Y, 0.0) + 0.016; z0 = HZ + r0                         # gesp vooraan: gouden kader
    v = Vorm()
    for (x0, x1, y0, y1) in ((-0.05, 0.05, 0.03, 0.044), (-0.05, 0.05, -0.044, -0.03), (-0.05, -0.036, -0.044, 0.044), (0.036, 0.05, -0.044, 0.044), (-0.006, 0.006, -0.03, 0.03)):
        q = [(x0, Y + y0, z0), (x1, Y + y0, z0), (x1, Y + y1, z0), (x0, Y + y1, z0)]; b = [(x, y, z - 0.012) for x, y, z in q]
        rows = [b, q]; v.grid(rows, 'Goud', closed_u=True, caps=True)
    parts.append(obj('gesp', v, sharp=40, bevel=0.002))
    return join('kriem', parts)

# ================= bontrand om de pols =================
def kmouw(side):
    fa = weight(side + 'ForeArm'); ha = weight(side + 'Hand'); q = (fa > 0.25) & (ha > 0.25); c = KP[q].mean(0)
    A = KP[(fa > 0.5) | (ha > 0.5)]; ax = np.linalg.svd(A - A.mean(0), full_matrices=False)[2][0]
    near = KP[(np.abs((KP - c) @ ax) < 0.03) & ((fa > 0.3) | (ha > 0.3))]
    d = (near - c) - np.outer((near - c) @ ax, ax); rr = np.linalg.norm(d, axis=1).max() + 0.006
    c = c - ax * 0.012 * (1 if ax[1] < 0 else -1)                # iets naar de elleboog
    u = nrm(np.cross(ax, [0, 0, 1])); w = np.cross(ax, u); n = 20; rws = []
    for i in range(n):
        a = 2 * PI * i / n; o = u * math.cos(a) + w * math.sin(a); cc = c + o * rr
        rws.append([cc + o * pa + ax * pb for pa, pb in circle(0.026, 8, 1.3)])
    v = Vorm(); v.grid(rws, 'Bont', closed_u=True, closed_v=True); o = fluff(obj('mouw', v, sharp=80), 0.012, 0.025, 0)
    o.name = 'kmouw' + side[0]; o.data.name = o.name; return o

PARTS = [kmuts(), kbaard(), kriem(), kmouw('Left'), kmouw('Right')]
for o in PARTS: print(o.name, len(o.data.polygons), 'vlakken', sum(len(p.vertices) - 2 for p in o.data.polygons), 'driehoeken', [m.name for m in o.data.materials])
if VORM:
    bpy.ops.object.select_all(action='SELECT')
    bpy.ops.export_scene.gltf(filepath=f'{OUT}/kerst_vorm.glb', export_format='GLB', use_selection=True, export_materials='EXPORT', export_tangents=False, export_apply=True, export_image_format='NONE')
    print('vorm klaar'); sys.exit(0)

# ---------- stoffen ----------
def m_KerstRood(n):                                              # fluweel: diep rood, zachte vlekken
    f = n.noise(180, 3, 0.6); n.set(n.mix(f, (0.42, 0.012, 0.02), (0.62, 0.03, 0.035)), 0.85, bump=f, strength=0.25, dist=0.002)
def m_Bont(n):                                                   # wit bont: plukjes
    f = n.noise(420, 4, 0.7); g = n.noise(60, 2); n.set(n.mix(n.mul(f, g), (0.78, 0.77, 0.74), (0.97, 0.96, 0.93)), 0.95, bump=f, strength=0.9, dist=0.004)
def m_Riem(n):
    f = n.noise(500, 2); ax = n.abs(n.Z); edge = n.inv(n.band(n.sub(n.Z, 0.905), -0.022, 0.022, 0.002))
    n.set(n.mix(edge, n.mix(f, G3(0.018), G3(0.035)), G3(0.06)), 0.45, bump=n.add(f, edge), strength=0.3, dist=0.001)
def m_Goud(n):
    s = n.noise(200, 2); n.set(n.mix(s, (0.85, 0.55, 0.12), (1.0, 0.76, 0.3)), n.mixf(s, 0.18, 0.3), metal=1.0)
exec(open(__file__.replace('kerst.py', 'onderdelen_bak.py')).read())
