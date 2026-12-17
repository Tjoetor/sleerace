# Blender (bpy, zonder scherm): stoffen als knopen opbouwen en bakken in plaatjes. Zelfde aanpak als onderdelen_bak.py, maar als functies:
# nieuwe modellen (beheerder.py) roepen bak() aan met hun eigen vormen en stoffen.
# Assen in de knopen = die van Blender: X = opzij, Y = naar achteren (-z van het spel), Z = omhoog.
# Uit: <naam>_uv.glb + <naam>_{kleur,plooien,ruw,holtes,metaal,tint}.png. "tint" = waar het spel een eigen kleur mag leggen.
import bpy, math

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
def m_Chroom(n):
    s = n.noise(260, 2, 0.6, (1, 0.02, 1)); n.set(n.mix(s, (0.86, 0.88, 0.9), (0.97, 0.98, 1.0)), n.mixf(s, 0.07, 0.2), metal=1.0)
def m_Staal(n):
    s = n.noise(300, 2, 0.6, (1, 0.03, 1)); n.set(n.mix(s, G3(0.55), G3(0.78)), n.mixf(s, 0.28, 0.5), bump=s, strength=0.15, dist=0.001, metal=1.0)
def m_Alu(n):
    s = n.noise(340, 2, 0.6, (1, 0.03, 1)); n.set(n.mix(s, (0.74, 0.76, 0.79), (0.9, 0.91, 0.93)), n.mixf(s, 0.3, 0.46), bump=s, strength=0.12, dist=0.001, metal=1.0)
def m_Rubber(n):
    f = n.noise(500, 2); n.set(n.mix(f, G3(0.02), G3(0.04)), 0.78, bump=f, strength=0.3, dist=0.001)
def plastic(n, col, rough=0.42):
    f = n.noise(300, 2); n.set(n.mix(f, tuple(v * 0.9 for v in col), col), rough, bump=f, strength=0.08, dist=0.0005)

def bak(parts, mats, makers, out, naam, zoom=None, size=1024, hoek=66, marge=0.004):
    """parts: de voorwerpen; mats: {naam: materiaal} (vormen.MATS); makers: {naam: functie(NT)}; zoom: {voorwerp: factor} = meer of minder plaats op het blad."""
    nts = {}
    for name, m in mats.items(): nts[name] = NT(m); makers[name](nts[name])
    # uv's: elk voorwerp uitvouwen, samen op één blad
    bpy.ops.object.select_all(action='DESELECT')
    for o in parts: o.select_set(True)
    bpy.context.view_layer.objects.active = parts[0]
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=math.radians(hoek), island_margin=0.0, area_weight=0.0, scale_to_bounds=False)
    bpy.ops.uv.average_islands_scale()
    bpy.ops.object.mode_set(mode='OBJECT')
    for o in parts:
        k = (zoom or {}).get(o.name, 1.0)
        if k != 1.0:
            for l in o.data.uv_layers.active.data: l.uv = (l.uv[0] * k, l.uv[1] * k)
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.select_all(action='SELECT')
    bpy.ops.uv.pack_islands(margin=marge, rotate=True, scale=True)
    bpy.ops.object.mode_set(mode='OBJECT')
    # bakken
    def img(name, data, sz):
        im = bpy.data.images.new(name, sz, sz, alpha=False, float_buffer=False); im.colorspace_settings.name = 'Non-Color' if data else 'sRGB'; return im
    tex = {}
    for name, n in nts.items(): t = n.t.nodes.new('ShaderNodeTexImage'); tex[name] = t; n.t.nodes.active = t
    sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.render.bake.use_selected_to_active = False
    if not bpy.data.worlds: bpy.data.worlds.new('w')
    sc.world = bpy.data.worlds[0]
    for i, o in enumerate(parts): o.location.x = i * 8.0      # uit elkaar: anders werpen de voorwerpen schaduw op elkaar (de knopen rekenen in de assen van het voorwerp, die blijven)
    bpy.ops.object.select_all(action='DESELECT')
    for o in parts: o.select_set(True)
    bpy.context.view_layer.objects.active = parts[0]
    def bake(kind, name, samples, data=False, sz=size, **kw):
        image = img(name, data, sz); sc.render.bake.margin = max(4, 10 * sz // 2048)
        for t in tex.values(): t.image = image
        sc.cycles.samples = samples; bpy.ops.object.bake(type=kind, **kw)
        image.filepath_raw = f'{out}/{naam}_{name}.png'; image.file_format = 'PNG'; image.save(); print('gebakken', name, flush=True)
    bake('DIFFUSE', 'kleur', 1, sz=size * 2, pass_filter={'COLOR'})
    bake('NORMAL', 'plooien', 1, True)
    bake('ROUGHNESS', 'ruw', 1, True)
    bake('AO', 'holtes', 48, True)
    for field in ('metal', 'tint'):                             # metaal en "hier mag kleur": als licht gebakken
        for name, n in nts.items():
            v = getattr(n, field); e = n.t.nodes.new('ShaderNodeEmission'); n.put(e.inputs[0], G3(float(v)) if isinstance(v, (int, float)) else n.gray(v)); n.t.links.new(e.outputs[0], n.out.inputs[0]); n.t.nodes.active = tex[name]
        bake('EMIT', 'metaal' if field == 'metal' else 'tint', 1, True)
    for o in parts: o.location.x = 0
    bpy.ops.object.select_all(action='DESELECT')
    for o in parts: o.select_set(True)
    bpy.ops.export_scene.gltf(filepath=f'{out}/{naam}_uv.glb', export_format='GLB', use_selection=True, export_materials='EXPORT', export_tangents=False, export_apply=True, export_image_format='NONE')
    print('klaar', flush=True)
