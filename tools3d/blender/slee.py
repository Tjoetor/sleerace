# Blender (bpy, zonder scherm): de slee krijgt echte details. Houtnerf, geborsteld staal en gevlochten touw worden als materiaal opgebouwd
# en daarna "gebakken" in drie plaatjes (kleur, plooien, holtes+ruwheid) die het spel op de slee legt.
# Gebruik: python3 slee.py -- <slee.glb> <uitmap>
import bpy, sys, math
src, out = sys.argv[-2], sys.argv[-1]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=src)
objs = [o for o in bpy.data.objects if o.type == 'MESH']
for o in bpy.data.objects: o.select_set(o.type == 'MESH')
bpy.context.view_layer.objects.active = objs[0]
bpy.ops.object.join(); ob = bpy.context.view_layer.objects.active
bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
bpy.ops.uv.smart_project(angle_limit=math.radians(66), island_margin=0.012, area_weight=0.0)
bpy.ops.object.mode_set(mode='OBJECT')
SIZE = 2048
def img(name, data=False):
    im = bpy.data.images.new(name, SIZE, SIZE, alpha=False, float_buffer=False); im.colorspace_settings.name = 'Non-Color' if data else 'sRGB'; return im
I_col, I_nor, I_ao, I_rgh = img('kleur'), img('plooien', True), img('holtes', True), img('ruw', True)

def mat_nodes(m):
    m.use_nodes = True; nt = m.node_tree; nt.nodes.clear()
    o = nt.nodes.new('ShaderNodeOutputMaterial'); p = nt.nodes.new('ShaderNodeBsdfPrincipled'); nt.links.new(p.outputs[0], o.inputs[0])
    tc = nt.nodes.new('ShaderNodeTexCoord')
    return nt, p, tc
def N(nt, kind, **kw):
    n = nt.nodes.new(kind)
    for k, v in kw.items(): setattr(n, k, v)
    return n
def mapping(nt, tc, scale):
    mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = scale; nt.links.new(tc.outputs['Object'], mp.inputs['Vector']); return mp
def noise(nt, vec, scale, detail, rough=0.55, dist=0.0):
    n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = scale; n.inputs['Detail'].default_value = detail; n.inputs['Roughness'].default_value = rough; n.inputs['Distortion'].default_value = dist
    nt.links.new(vec.outputs[0], n.inputs['Vector']); return n
def ramp(nt, src, stops, sock='Fac'):
    r = nt.nodes.new('ShaderNodeValToRGB'); el = r.color_ramp.elements
    while len(el) > len(stops): el.remove(el[-1])
    while len(el) < len(stops): el.new(0.5)
    for e, (pos, col) in zip(el, stops): e.position = pos; e.color = (*col, 1)
    nt.links.new(src.outputs[sock] if isinstance(sock, str) else src.outputs[sock], r.inputs[0]); return r
def mix(nt, a, b, mode='MULTIPLY', fac=1.0):
    m = nt.nodes.new('ShaderNodeMix'); m.data_type = 'RGBA'; m.blend_type = mode; m.inputs[0].default_value = fac
    O = lambda n: n.outputs[2] if n.bl_idname == 'ShaderNodeMix' else n.outputs[0]   # een mengknoop geeft zijn kleur op uitgang 2
    nt.links.new(O(a), m.inputs[6]); nt.links.new(O(b), m.inputs[7]); return m
def bump(nt, p, h, strength, dist=0.003):
    b = nt.nodes.new('ShaderNodeBump'); b.inputs['Strength'].default_value = strength; b.inputs['Distance'].default_value = dist
    nt.links.new(h.outputs[0], b.inputs['Height']); nt.links.new(b.outputs[0], p.inputs['Normal'])
G = lambda v: (v, v, v)

def wood(m, dark):
    nt, p, tc = mat_nodes(m)
    # nerf: donkere lijnen in de lengte van de slee (Y), om de 4 à 8 mm, licht golvend; daaronder brede banen licht en donker hout en per plank een eigen tint
    wv = nt.nodes.new('ShaderNodeTexWave'); wv.wave_type = 'BANDS'; wv.bands_direction = 'X'; wv.wave_profile = 'SAW'
    wv.inputs['Scale'].default_value = 1.0; wv.inputs["Distortion"].default_value = 5.0; wv.inputs['Detail'].default_value = 3.0; wv.inputs['Detail Scale'].default_value = 1.2
    nt.links.new(mapping(nt, tc, (105, 1.6, 40)).outputs[0], wv.inputs['Vector'])
    lines = ramp(nt, wv, [(0.0, G(0.36 if dark else 0.44)), (0.4, G(0.9)), (1.0, G(1.0))], 'Fac')
    broad = ramp(nt, noise(nt, mapping(nt, tc, (22, 1.0, 22)), 3.0, 4, 0.6, 0.8), [(0.3, (0.74, 0.70, 0.66)), (0.7, (1.0, 1.0, 1.0))])
    geo = nt.nodes.new('ShaderNodeNewGeometry')
    plank = ramp(nt, geo, [(0.0, (0.84, 0.80, 0.76)), (1.0, (1.0, 1.0, 1.0))], 'Random Per Island')
    col = mix(nt, mix(nt, lines, broad), plank)
    nt.links.new(col.outputs[2], p.inputs['Base Color'])
    rg = ramp(nt, wv, [(0.0, G(0.78)), (0.3, G(0.5)), (1.0, G(0.42))], 'Fac'); nt.links.new(rg.outputs[0], p.inputs['Roughness'])
    b = nt.nodes.new('ShaderNodeBump'); b.inputs['Strength'].default_value = 0.5; b.inputs['Distance'].default_value = 0.0015
    nt.links.new(lines.outputs[0], b.inputs['Height']); nt.links.new(b.outputs[0], p.inputs['Normal'])
def steel(m):
    nt, p, tc = mat_nodes(m)
    brush = ramp(nt, noise(nt, mapping(nt, tc, (400, 3, 400)), 3.0, 2), [(0.35, G(0.72)), (0.65, G(1.0))])
    spots = ramp(nt, noise(nt, mapping(nt, tc, (9, 9, 9)), 3.0, 6, 0.7), [(0.58, (1, 1, 1)), (0.74, (0.72, 0.52, 0.38))])
    col = mix(nt, brush, spots); nt.links.new(col.outputs[2], p.inputs['Base Color'])
    rg = ramp(nt, noise(nt, mapping(nt, tc, (400, 3, 400)), 3.0, 2), [(0.3, G(0.30)), (0.7, G(0.52))]); nt.links.new(rg.outputs[0], p.inputs['Roughness'])
    b = nt.nodes.new('ShaderNodeBump'); b.inputs['Strength'].default_value = 0.25; b.inputs['Distance'].default_value = 0.001
    nt.links.new(brush.outputs[0], b.inputs['Height']); nt.links.new(b.outputs[0], p.inputs['Normal'])
def rope(m):
    nt, p, tc = mat_nodes(m)
    w = nt.nodes.new('ShaderNodeTexWave'); w.wave_type = 'BANDS'; w.bands_direction = 'DIAGONAL'; w.inputs['Scale'].default_value = 55; w.inputs['Distortion'].default_value = 1.5; w.inputs['Detail'].default_value = 2
    nt.links.new(tc.outputs['Object'], w.inputs['Vector'])
    strands = ramp(nt, w, [(0.2, G(0.6)), (0.7, G(1.0))], 'Fac')
    fuzz = ramp(nt, noise(nt, mapping(nt, tc, (300, 300, 300)), 2.0, 2), [(0.3, G(0.82)), (0.7, G(1.0))])
    col = mix(nt, strands, fuzz); nt.links.new(col.outputs[2], p.inputs['Base Color']); p.inputs['Roughness'].default_value = 0.9
    b = nt.nodes.new('ShaderNodeBump'); b.inputs['Strength'].default_value = 0.8; b.inputs['Distance'].default_value = 0.004
    nt.links.new(strands.outputs[0], b.inputs['Height']); nt.links.new(b.outputs[0], p.inputs['Normal'])
for m in ob.data.materials:
    n = m.name.lower()
    if 'rope' in n: rope(m)
    elif 'metal' in n: steel(m)
    else: wood(m, 'dark' in n)
# bakdoel: in elk materiaal een (los) plaatje dat actief staat
tex = {}
for m in ob.data.materials:
    t = m.node_tree.nodes.new('ShaderNodeTexImage'); tex[m.name] = t; m.node_tree.nodes.active = t
sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'
bpy.context.scene.render.bake.margin = 12; sc.render.bake.use_selected_to_active = False
bpy.ops.object.select_all(action='DESELECT'); ob.select_set(True); bpy.context.view_layer.objects.active = ob
def bake(kind, image, samples, **kw):
    for t in tex.values(): t.image = image
    sc.cycles.samples = samples
    bpy.ops.object.bake(type=kind, **kw)
    image.filepath_raw = f'{out}/slee_{image.name}.png'; image.file_format = 'PNG'; image.save(); print('gebakken', image.name)
bake('DIFFUSE', I_col, 1, pass_filter={'COLOR'})
bake('NORMAL', I_nor, 1)
bake('ROUGHNESS', I_rgh, 1)
if not bpy.data.worlds: bpy.data.worlds.new('w')
sc.world = bpy.data.worlds[0]
bake('AO', I_ao, 48)
# uitvoer: de vorm met de nieuwe UV's; de plaatjes hangt tools3d/slee.mjs eraan
bpy.ops.export_scene.gltf(filepath=f'{out}/slee_uv.glb', export_format='GLB', use_selection=True, export_materials='EXPORT', export_tangents=False, export_apply=True, export_image_format='NONE')
print('klaar')
