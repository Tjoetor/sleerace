# Blender (bpy, zonder scherm): gereedschap om vormen op te bouwen uit punten. Zelfde gereedschap als in onderdelen.py (daar staat het nog in het
# bestand zelf); nieuwe modellen (beheerder.py) lezen het hier.
# Alles in de assen van het spel: x = opzij, y = omhoog, z = naar achteren (voorkant = -z). Blender krijgt (x, -z, y).
import bpy, bmesh, math
import numpy as np
PI = math.pi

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
