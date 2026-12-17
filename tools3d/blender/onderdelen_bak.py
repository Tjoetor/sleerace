# Tweede helft van onderdelen.py (wordt daar ingelezen): de stoffen (lak, chroom, stof, rubber...) als knopen opbouwen en bakken in plaatjes.
# Assen in de knopen = die van Blender: X = opzij, Y = naar achteren (-z van het spel), Z = omhoog.
# Uit: onderdelen_uv.glb + onderdelen_{kleur,plooien,ruw,holtes,metaal,tint}.png. "tint" = waar het spel de kleur van het kind mag leggen.
SIZE = globals().get('BAKSIZE', 2048)
NAAM = globals().get('NAAM', 'onderdelen')
class NT:
    def __init__(s, m):
        m.use_nodes = True; s.m = m; s.t = m.node_tree; s.t.nodes.clear(); N = s.t.nodes.new
        s.out = N('ShaderNodeOutputMaterial'); s.p = N('ShaderNodeBsdfPrincipled'); s.t.links.new(s.p.outputs[0], s.out.inputs[0])
        s.tc = N('ShaderNodeTexCoord'); xyz = N('ShaderNodeSeparateXYZ'); s.t.links.new(s.tc.outputs['Object'], xyz.inputs[0]); s.X, s.Y, s.Z = xyz.outputs
        g = N('ShaderNodeNewGeometry'); nz = N('ShaderNodeSeparateXYZ'); s.t.links.new(g.outputs['Normal'], nz.inputs[0]); s.NX, s.NY, s.NZ = nz.outputs
        s.metal = 0.0; s.tint = 0.0
    def put(s, sock, v):
        if isinstance(v, (int, float)): sock.default_value = v
        elif isinstance(v, tuple): sock.default_value = (*v, 1) if len(v) == 3 else v
        else: s.t.links.new(v, sock)
    def math(s, op, a, b=0.0, c=0.0, clamp=False):
        n = s.t.nodes.new('ShaderNodeMath'); n.operation = op; n.use_clamp = clamp; s.put(n.inputs[0], a); s.put(n.inputs[1], b); s.put(n.inputs[2], c); return n.outputs[0]
    def add(s, a, b): return s.math('ADD', a, b)
    def sub(s, a, b): return s.math('SUBTRACT', a, b)
    def mul(s, a, b): return s.math('MULTIPLY', a, b)
    def abs(s, a): return s.math('ABSOLUTE', a)
    def max(s, a, b): return s.math('MAXIMUM', a, b)
    def min(s, a, b): return s.math('MINIMUM', a, b)
    def inv(s, a): return s.math('SUBTRACT', 1.0, a, clamp=True)
    def step(s, x, lo, hi):                                     # vloeiend van 0 (x <= lo) naar 1 (x >= hi)
        n = s.t.nodes.new('ShaderNodeMapRange'); n.interpolation_type = 'SMOOTHSTEP'; s.put(n.inputs[0], x); s.put(n.inputs[1], lo); s.put(n.inputs[2], hi); n.inputs[3].default_value = 0; n.inputs[4].default_value = 1; return n.outputs[0]
    def band(s, x, lo, hi, soft=0.0015): return s.mul(s.step(x, lo - soft, lo + soft), s.inv(s.step(x, hi - soft, hi + soft)))   # 1 tussen lo en hi
    def mix(s, f, a, b):
        n = s.t.nodes.new('ShaderNodeMix'); n.data_type = 'RGBA'; n.blend_type = 'MIX'; s.put(n.inputs[0], f); s.put(n.inputs[6], a); s.put(n.inputs[7], b); return n.outputs[2]
    def mixf(s, f, a, b):
        n = s.t.nodes.new('ShaderNodeMix'); n.data_type = 'FLOAT'; s.put(n.inputs[0], f); s.put(n.inputs[2], a); s.put(n.inputs[3], b); return n.outputs[0]
    def gray(s, v): n = s.t.nodes.new('ShaderNodeCombineColor'); s.put(n.inputs[0], v); s.put(n.inputs[1], v); s.put(n.inputs[2], v); return n.outputs[0]
    def noise(s, scale, detail=2.0, rough=0.5, stretch=(1, 1, 1)):
        mp = s.t.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = stretch; s.t.links.new(s.tc.outputs['Object'], mp.inputs['Vector'])
        n = s.t.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = scale; n.inputs['Detail'].default_value = detail; n.inputs['Roughness'].default_value = rough; s.t.links.new(mp.outputs[0], n.inputs['Vector']); return n.outputs[0]
    def ramp(s, x, stops):
        r = s.t.nodes.new('ShaderNodeValToRGB'); el = r.color_ramp.elements
        while len(el) < len(stops): el.new(0.5)
        for e, (pos, col) in zip(el, stops): e.position = pos; e.color = (*col, 1)
        s.put(r.inputs[0], x); return r.outputs[0]
    def fract(s, x): return s.math('FRACT', x)
    def tri(s, x): return s.math('PINGPONG', x, 0.5)            # zaagtand 0..0,5..0
    def set(s, color, rough, bump=None, strength=0.4, dist=0.002, metal=0.0, tint=0.0):
        s.put(s.p.inputs['Base Color'], color); s.put(s.p.inputs['Roughness'], rough); s.metal = metal; s.tint = tint
        if bump is not None:
            b = s.t.nodes.new('ShaderNodeBump'); b.inputs['Strength'].default_value = strength; b.inputs['Distance'].default_value = dist; s.put(b.inputs['Height'], bump); s.t.links.new(b.outputs[0], s.p.inputs['Normal'])
G3 = lambda v: (v, v, v)
WIT, ZWART = (0.9, 0.9, 0.88), (0.018, 0.019, 0.022)
def lak(n, base=0.93):                                           # gladde lak, iets wolkig
    return n.mix(n.noise(14, 2), G3(base * 0.95), G3(base))
def m_TintLak(n):                                                # de kuip: witte baan over de rug, donkere stootrand onderaan
    top = n.step(n.NZ, 0.35, 0.6); ax = n.abs(n.X)
    stripe = n.mul(n.band(ax, -1, 0.034), top); pin = n.mul(n.band(ax, 0.046, 0.054), top); low = n.inv(n.step(n.Z, 0.028, 0.036)); side = n.mul(n.band(n.Z, 0.15, 0.162), n.inv(top))
    c = n.mix(stripe, lak(n), WIT); c = n.mix(n.max(pin, side), c, G3(0.05)); c = n.mix(low, c, ZWART)
    n.set(c, n.mixf(low, 0.2, 0.7), tint=n.inv(n.max(n.max(stripe, pin), n.max(low, side))))
def m_Schuim(n):
    q = n.max(n.band(n.tri(n.mul(n.Y, 6.0)), -1, 0.035, 0.012), n.band(n.tri(n.mul(n.X, 6.0)), -1, 0.035, 0.012)); f = n.noise(900, 2)
    n.set(n.mix(q, n.mix(f, G3(0.03), G3(0.05)), G3(0.012)), 0.88, bump=n.sub(f, n.mul(q, 3.0)), strength=0.6, dist=0.003)
def m_Chroom(n):
    s = n.noise(260, 2, 0.6, (1, 0.02, 1)); n.set(n.mix(s, (0.86, 0.88, 0.9), (0.97, 0.98, 1.0)), n.mixf(s, 0.07, 0.2), metal=1.0)
def m_Staal(n):
    s = n.noise(300, 2, 0.6, (1, 0.03, 1)); n.set(n.mix(s, G3(0.55), G3(0.78)), n.mixf(s, 0.28, 0.5), bump=s, strength=0.15, dist=0.001, metal=1.0)
def m_Alu(n):
    s = n.noise(340, 2, 0.6, (1, 0.03, 1)); n.set(n.mix(s, (0.74, 0.76, 0.79), (0.9, 0.91, 0.93)), n.mixf(s, 0.3, 0.46), bump=s, strength=0.12, dist=0.001, metal=1.0)
def m_Rubber(n):
    f = n.noise(500, 2); n.set(n.mix(f, G3(0.02), G3(0.04)), 0.78, bump=f, strength=0.3, dist=0.001)
def m_Voering(n):
    f = n.noise(700, 2); n.set(n.mix(f, G3(0.022), G3(0.045)), 0.95, bump=f, strength=0.5, dist=0.002)
def m_TintSki(n):                                                # ski: houtnerf in de lengte, witte punt, lichte bies, zwarte onderkant
    wv = n.t.nodes.new('ShaderNodeTexWave'); wv.wave_type = 'BANDS'; wv.bands_direction = 'X'; wv.wave_profile = 'SAW'; wv.inputs['Scale'].default_value = 1.0; wv.inputs['Distortion'].default_value = 5.0; wv.inputs['Detail'].default_value = 3.0; wv.inputs['Detail Scale'].default_value = 1.2
    mp = n.t.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (105, 1.6, 40); n.t.links.new(n.tc.outputs['Object'], mp.inputs['Vector']); n.t.links.new(mp.outputs[0], wv.inputs['Vector'])
    grain = n.ramp(wv.outputs['Fac'], [(0.0, G3(0.5)), (0.4, G3(0.9)), (1.0, G3(1.0))]); broad = n.mix(n.noise(3, 4, 0.6, (22, 1, 22)), G3(0.78), G3(1.0))
    wood = n.t.nodes.new('ShaderNodeMix'); wood.data_type = 'RGBA'; wood.blend_type = 'MULTIPLY'; wood.inputs[0].default_value = 1; n.t.links.new(grain, wood.inputs[6]); n.t.links.new(broad, wood.inputs[7])
    under = n.inv(n.step(n.NZ, -0.6, -0.3)); tip = n.max(n.step(n.Y, 0.80, 0.83), n.inv(n.step(n.Y, -0.77, -0.74))); d = n.abs(n.sub(n.abs(n.X), 0.252)); bies = n.mul(n.band(d, -1, 0.007), n.step(n.NZ, 0.5, 0.8)); rand = n.mul(n.band(d, 0.066, 0.2), n.step(n.NZ, 0.5, 0.8))
    c = n.mix(n.max(tip, bies), wood.outputs[2], WIT); c = n.mix(rand, c, G3(0.2)); c = n.mix(under, c, ZWART)
    n.set(c, n.mixf(under, 0.62, 0.3), bump=grain, strength=0.25, dist=0.001, tint=n.inv(n.max(n.max(tip, bies), n.max(under, rand))))
def m_TintStof(n):                                               # geweven doek: fijn ruitje, zoom met stiksel langs de buizen
    wx = n.tri(n.mul(n.X, 190.0)); wy = n.tri(n.mul(n.Y, 190.0)); weave = n.add(n.mul(wx, 1.0), n.mul(wy, 1.0)); f = n.noise(60, 3)
    ax = n.abs(n.X); hem = n.step(ax, 0.218, 0.222); st = n.mul(n.band(ax, 0.2265, 0.2305, 0.0008), n.band(n.fract(n.mul(n.Y, 55.0)), 0.2, 0.75, 0.04))
    c = n.mix(weave, G3(0.74), G3(1.0)); c = n.mix(f, c, n.mix(weave, G3(0.66), G3(0.9))); c = n.mix(hem, c, n.mix(weave, G3(0.6), G3(0.8))); c = n.mix(st, c, WIT)
    n.set(c, 0.92, bump=n.add(weave, n.mul(st, 2.0)), strength=0.5, dist=0.0015, tint=n.inv(st))
def helm_lak(n, aero):
    ax = n.abs(n.X)
    if aero:                                                      # twee witte banen die naar de staartpunt lopen, donkere lijn ertussen
        w = n.mixf(n.step(n.Y, -0.1, 0.5), 0.05, 0.012); s1 = n.mul(n.step(ax, 0.017, 0.023), n.inv(n.step(n.sub(ax, w), 0.017, 0.023))); mid = n.band(ax, -1, 0.012, 0.003); flank = n.band(n.Z, 1.37, 1.392, 0.003)
        white = n.max(s1, n.mul(flank, n.mul(n.band(n.Y, 0.0, 0.2, 0.012), n.step(ax, 0.12, 0.14)))); dark = mid
    else:                                                         # witte baan over het midden met donkere biezen, zes luchtgaten
        white = n.band(ax, -1, 0.03, 0.003); pin = n.band(ax, 0.037, 0.044, 0.002)
        px = n.sub(ax, 0.092); py = n.sub(n.fract(n.mul(n.add(n.Y, 0.1), 1 / 0.085)), 0.5)             # gaten om de 8,5 cm van voor naar achter
        ell = n.add(n.math('POWER', n.mul(px, 1 / 0.019), 2.0), n.math('POWER', n.mul(py, 0.085 / 0.03), 2.0)); vent = n.mul(n.mul(n.inv(n.step(ell, 0.8, 1.0)), n.band(n.Y, -0.105, 0.15, 0.002)), n.step(n.Z, 1.545, 1.56))
        dark = n.max(pin, vent); n.vent = vent
    c = n.mix(white, lak(n), WIT); c = n.mix(dark, c, G3(0.03))
    n.set(c, n.mixf(dark, 0.18, 0.6), bump=(n.inv(n.vent) if not aero else None), strength=0.6, dist=0.004, tint=n.inv(n.max(white, dark)))
def m_TintHelm(n): helm_lak(n, False)
def m_TintHelmA(n): helm_lak(n, True)
def m_Montuur(n):
    f = n.noise(400, 2); edge = n.band(n.Z, 1.4795, 1.4835); n.set(n.mix(edge, n.mix(f, G3(0.02), G3(0.035)), (0.95, 0.35, 0.05)), 0.32, bump=f, strength=0.1, dist=0.0005)
def m_Glas(n):                                                   # spiegelglas: regenboog schuin over het glas
    t = n.add(n.mul(n.sub(n.Z, 1.31), 0.78 / 0.17), n.mul(n.add(n.X, 0.21), 0.22 / 0.42))
    c = n.ramp(t, [(0.0, (1.0, 0.8, 0.05)), (0.22, (1.0, 0.33, 0.02)), (0.42, (0.95, 0.05, 0.4)), (0.62, (0.4, 0.1, 0.95)), (0.8, (0.05, 0.3, 1.0)), (1.0, (0.05, 0.85, 0.8))])
    n.set(c, 0.07, metal=1.0)
def m_Band(n):                                                   # elastiek: wit met drie gekleurde strepen, fijn geribbeld
    z = n.Z; rib = n.tri(n.mul(z, 260.0)); c = n.mix(n.band(z, 1.411, 1.421, 0.0006), G3(0.86), (1.0, 0.33, 0.02)); c = n.mix(n.band(z, 1.393, 1.403, 0.0006), c, (0.95, 0.05, 0.4)); c = n.mix(n.band(z, 1.375, 1.385, 0.0006), c, (0.05, 0.3, 1.0))
    n.set(c, 0.9, bump=rib, strength=0.5, dist=0.001)
def plastic(n, col, rough=0.42):
    f = n.noise(300, 2); n.set(n.mix(f, tuple(v * 0.9 for v in col), col), rough, bump=f, strength=0.08, dist=0.0005)
def m_Teal(n): plastic(n, (0.0, 0.5, 0.47))
def m_Wit(n): plastic(n, (0.88, 0.9, 0.9), 0.3)
def m_Oranje(n): plastic(n, (1.0, 0.3, 0.01))
def m_Geel(n): plastic(n, (1.0, 0.72, 0.02), 0.35)
def m_RoodZool(n):                                               # rode rubberzool: groeven onderaan, ribbels opzij
    under = n.inv(n.step(n.NZ, -0.6, -0.3)); gro = n.mul(n.band(n.tri(n.mul(n.add(n.Y, n.mul(n.abs(n.sub(n.X, ZC[0])), 0.6)), 28.0)), -1, 0.14, 0.02), under); rib = n.mul(n.band(n.tri(n.mul(n.Z, 55.0)), -1, 0.1, 0.03), n.inv(under))
    d = n.max(gro, rib); n.set(n.mix(d, (0.62, 0.02, 0.015), (0.2, 0.005, 0.005)), 0.7, bump=n.inv(d), strength=0.7, dist=0.004)
MAKERS = {k[2:]: v for k, v in list(globals().items()) if k.startswith('m_')}
nts = {}
for name, m in MATS.items(): nts[name] = NT(m); MAKERS[name](nts[name])

# ---------- uv's: elk onderdeel uitvouwen, samen op één blad. Hoofd en boots krijgen meer plaats dan hun maat (je ziet ze van dichtbij) ----------
bpy.ops.object.select_all(action='DESELECT')
for o in PARTS: o.select_set(True)
bpy.context.view_layer.objects.active = PARTS[0]
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
bpy.ops.uv.smart_project(angle_limit=math.radians(66), island_margin=0.0, area_weight=0.0, scale_to_bounds=False)
bpy.ops.uv.average_islands_scale()
bpy.ops.object.mode_set(mode='OBJECT')
ZOOM = {'slee1': 0.62, 'slee2': 0.8, 'slee3': 0.85, 'hoofd1': 1.25, 'hoofd2': 1.25, 'hoofd3': 1.5, 'boot1': 1.5, 'boot2': 1.5, 'boot3': 1.5}
for o in PARTS:
    uv = o.data.uv_layers.active.data; k = ZOOM.get(o.name, 1.0)
    for l in uv: l.uv = (l.uv[0] * k, l.uv[1] * k)
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.select_all(action='SELECT')
bpy.ops.uv.pack_islands(margin=0.004, rotate=True, scale=True)
bpy.ops.object.mode_set(mode='OBJECT')

# ---------- bakken ----------
def img(name, data=False, size=SIZE):
    im = bpy.data.images.new(name, size, size, alpha=False, float_buffer=False); im.colorspace_settings.name = 'Non-Color' if data else 'sRGB'; return im
tex = {}
for name, n in nts.items(): t = n.t.nodes.new('ShaderNodeTexImage'); tex[name] = t; n.t.nodes.active = t
sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.render.bake.margin = 10; sc.render.bake.use_selected_to_active = False
if not bpy.data.worlds: bpy.data.worlds.new('w')
sc.world = bpy.data.worlds[0]
for i, o in enumerate(PARTS): o.location.x = i * 6.0          # uit elkaar: anders werpen de onderdelen schaduw op elkaar (de knopen rekenen in de assen van het voorwerp, die blijven)
bpy.ops.object.select_all(action='DESELECT')
for o in PARTS: o.select_set(True)
bpy.context.view_layer.objects.active = PARTS[0]
def bake(kind, name, samples, data=False, size=SIZE, **kw):
    image = img(name, data, size); sc.render.bake.margin = 10 * size // SIZE
    for t in tex.values(): t.image = image
    sc.cycles.samples = samples; bpy.ops.object.bake(type=kind, **kw)
    image.filepath_raw = f'{OUT}/{NAAM}_{name}.png'; image.file_format = 'PNG'; image.save(); print('gebakken', name, flush=True)
bake('DIFFUSE', 'kleur', 1, size=SIZE * 2, pass_filter={'COLOR'})
bake('NORMAL', 'plooien', 1, True)
bake('ROUGHNESS', 'ruw', 1, True)
bake('AO', 'holtes', 64, True)
for field in ('metal', 'tint'):                                 # metaal en "hier mag kleur": als licht gebakken
    for name, n in nts.items():
        e = n.t.nodes.new('ShaderNodeEmission'); n.put(e.inputs[0], n.gray(getattr(n, field)) if not isinstance(getattr(n, field), (int, float)) else G3(float(getattr(n, field)))); n.t.links.new(e.outputs[0], n.out.inputs[0]); n.t.nodes.active = tex[name]
    bake('EMIT', 'metaal' if field == 'metal' else 'tint', 1, True, SIZE * 2)
for o in PARTS: o.location.x = 0
bpy.ops.object.select_all(action='DESELECT')
for o in PARTS: o.select_set(True)
bpy.ops.export_scene.gltf(filepath=f'{OUT}/{NAAM}_uv.glb', export_format='GLB', use_selection=True, export_materials='EXPORT', export_tangents=False, export_apply=True, export_image_format='NONE')
print('klaar')
