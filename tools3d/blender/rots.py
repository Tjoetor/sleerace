# Blender: rotsblokken met een sneeuwkap. Een hoekige rots (bol, afgeplat door willekeurige snijvlakken, met ruwe korrel) krijgt bovenop een dik pak sneeuw.
# De fijne vorm (40.000 punten) wordt gebakken in kleur- en plooienplaatjes voor een lichte spelversie (±700 driehoeken per rots).
# Gebruik: python3 rots.py -- <uitmap>   ->  rots1.glb, rots2.glb, rots3.glb + een kijkplaatje
import bpy, bmesh, sys, math, random
import numpy as np
from mathutils import Vector
out = sys.argv[-1]
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'
SIZE = 512

def rock_mat():
    m = bpy.data.materials.new('rots_hoog'); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear()
    o = nt.nodes.new('ShaderNodeOutputMaterial'); p = nt.nodes.new('ShaderNodeBsdfPrincipled'); nt.links.new(p.outputs[0], o.inputs[0])
    tc = nt.nodes.new('ShaderNodeTexCoord')
    def noise(scale, detail, rough=0.6, vec=None, sc3=None):
        n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = scale; n.inputs['Detail'].default_value = detail; n.inputs['Roughness'].default_value = rough
        if sc3: mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = sc3; nt.links.new(tc.outputs['Object'], mp.inputs['Vector']); nt.links.new(mp.outputs[0], n.inputs['Vector'])
        else: nt.links.new(tc.outputs['Object'], n.inputs['Vector'])
        return n
    def ramp(src, stops, sock=0):
        r = nt.nodes.new('ShaderNodeValToRGB'); el = r.color_ramp.elements
        while len(el) < len(stops): el.new(0.5)
        for e, (pos, col) in zip(el, stops): e.position = pos; e.color = (*col, 1)
        nt.links.new(src.outputs[sock], r.inputs[0]); return r
    def mix(a, b, mode='MULTIPLY', fac=1.0, facnode=None):
        x = nt.nodes.new('ShaderNodeMix'); x.data_type = 'RGBA'; x.blend_type = mode; x.inputs[0].default_value = fac
        O = lambda n: n.outputs[2] if n.bl_idname == 'ShaderNodeMix' else n.outputs[0]
        nt.links.new(O(a), x.inputs[6]); nt.links.new(O(b), x.inputs[7])
        if facnode: nt.links.new(O(facnode), x.inputs[0])
        return x
    base = ramp(noise(2.2, 8, 0.65), [(0.3, (0.13, 0.105, 0.09)), (0.5, (0.27, 0.215, 0.17)), (0.72, (0.43, 0.35, 0.27))], 'Fac')
    strata = ramp(noise(3.0, 4, 0.5, sc3=(1.5, 1.5, 9)), [(0.42, (0.72, 0.70, 0.68)), (0.6, (1, 1, 1))], 'Fac')            # gelaagdheid: banden ongeveer horizontaal
    vor = nt.nodes.new('ShaderNodeTexVoronoi'); vor.feature = 'DISTANCE_TO_EDGE'; vor.inputs['Scale'].default_value = 1.7; wp = nt.nodes.new('ShaderNodeMix'); wp.data_type = 'RGBA'; wp.blend_type = 'ADD'; wp.inputs[0].default_value = 0.45; nt.links.new(tc.outputs['Object'], wp.inputs[6]); nt.links.new(noise(2.6, 4).outputs['Color'], wp.inputs[7]); nt.links.new(wp.outputs[2], vor.inputs['Vector'])   # barsten: grillig, niet als kasseien
    cracks = ramp(vor, [(0.0, (0.3, 0.28, 0.27)), (0.02, (1, 1, 1))], 'Distance')
    lichen = ramp(noise(7, 5, 0.7), [(0.60, (1, 1, 1)), (0.72, (0.82, 0.86, 0.66))], 'Fac')
    rock = mix(mix(mix(base, strata), cracks), lichen)
    # sneeuw: waar het punt als sneeuw gemerkt is (kleurlaag 'sneeuw'), met een korrelige rand
    att = nt.nodes.new('ShaderNodeAttribute'); att.attribute_name = 'sneeuw'
    edge = nt.nodes.new('ShaderNodeMath'); edge.operation = 'ADD'; nt.links.new(att.outputs['Fac'], edge.inputs[0]); nz = noise(9, 4, 0.7); mm = nt.nodes.new('ShaderNodeMath'); mm.operation = 'MULTIPLY'; mm.inputs[1].default_value = 0.35; nt.links.new(nz.outputs['Fac'], mm.inputs[0]); nt.links.new(mm.outputs[0], edge.inputs[1])
    k = ramp(edge, [(0.60, (0, 0, 0)), (0.70, (1, 1, 1))])
    snow = nt.nodes.new('ShaderNodeRGB'); snow.outputs[0].default_value = (0.93, 0.95, 1.0, 1)
    col = mix(rock, snow, 'MIX', 1.0, k)
    nt.links.new(col.outputs[2], p.inputs['Base Color'])
    rg = mix(ramp(noise(5, 3), [(0, (0.9,)*3), (1, (0.7,)*3)], 'Fac'), ramp(k, [(0, (1, 1, 1)), (1, (0.93,) * 3)]))
    nt.links.new(rg.outputs[2], p.inputs['Roughness'])
    b = nt.nodes.new('ShaderNodeBump'); b.inputs['Strength'].default_value = 0.9; b.inputs['Distance'].default_value = 0.03
    h = mix(mix(noise(9, 10, 0.7), cracks), ramp(k, [(0, (1, 1, 1)), (1, (0.5,) * 3)]), 'MIX', 1.0, k)
    nt.links.new(h.outputs[2], b.inputs['Height']); nt.links.new(b.outputs[0], p.inputs['Normal'])
    return m
HI = rock_mat()

def make(seed, sx, sy, sz):
    rnd = random.Random(seed); rs = np.random.default_rng(seed)
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=6, radius=1); ob = bpy.context.active_object; me = ob.data
    n = len(me.vertices); co = np.zeros(n * 3); me.vertices.foreach_get('co', co); co = co.reshape(-1, 3); d = co / np.linalg.norm(co, axis=1, keepdims=True)
    # snijvlakken: de bol wordt een veelvlak (hoekige rots)
    r = np.full(n, 1.35)
    for k in range(26):
        p = rs.standard_normal(3); p /= np.linalg.norm(p); off = 0.62 + rs.random() * 0.36
        dot = d @ p; r = np.where(dot > 1e-3, np.minimum(r, off / np.maximum(dot, 1e-3)), r)
    co = d * r[:, None]
    # ruwheid: een paar lagen ruis langs de richting (goedkoop: sinussen met willekeurige richtingen)
    for amp, freq in ((0.05, 3), (0.025, 7), (0.012, 15)):
        for _ in range(5):
            q = rs.standard_normal(3); q /= np.linalg.norm(q); ph = rs.random() * 6.28
            co += d * (amp * np.sin((co @ q) * freq + ph))[:, None]
    co *= np.array([sx, sy, sz]); co[:, 2] = np.maximum(co[:, 2], -0.28 * sz)      # onderkant plat (zit in de sneeuw)
    me.vertices.foreach_set('co', co.ravel()); me.update()
    # sneeuwkap: wat naar boven kijkt, krijgt een dik en bol pak sneeuw
    nor = np.zeros(n * 3); me.vertices.foreach_get('normal', nor); nor = nor.reshape(-1, 3)
    up = np.clip((nor[:, 2] - 0.42) / 0.3, 0, 1); up = up * up * (3 - 2 * up)
    co[:, 2] += up * 0.20; co[:, 0] += nor[:, 0] * up * 0.06; co[:, 1] += nor[:, 1] * up * 0.06
    me.vertices.foreach_set('co', co.ravel()); me.update()
    att = me.color_attributes.new('sneeuw', 'FLOAT_COLOR', 'POINT'); att.data.foreach_set('color', np.repeat(up, 4))
    # het pak sneeuw glad maken
    bm = bmesh.new(); bm.from_mesh(me); vs = [v for v in bm.verts if up[v.index] > 0.5]
    bmesh.ops.smooth_vert(bm, verts=vs, factor=0.8, use_axis_x=True, use_axis_y=True, use_axis_z=True); bmesh.ops.smooth_vert(bm, verts=vs, factor=0.8, use_axis_x=True, use_axis_y=True, use_axis_z=True)
    bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = True
    me.materials.append(HI); ob.name = f'hoog{seed}'
    # lichte versie
    bpy.ops.object.duplicate(); lo = bpy.context.active_object; lo.name = f'rots{seed}'
    dm = lo.modifiers.new('d', 'DECIMATE'); dm.ratio = 720 / len(lo.data.polygons); bpy.ops.object.modifier_apply(modifier='d')
    lo.data.materials.clear(); m = bpy.data.materials.new(f'rots{seed}'); m.use_nodes = True; lo.data.materials.append(m)
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=math.radians(70), island_margin=0.02); bpy.ops.object.mode_set(mode='OBJECT')
    nt = m.node_tree; t = nt.nodes.new('ShaderNodeTexImage'); nt.nodes.active = t
    imgs = {}
    for kind, data in (('kleur', False), ('plooien', True)):
        im = bpy.data.images.new(f'rots{seed}_{kind}', SIZE, SIZE, alpha=False); im.colorspace_settings.name = 'Non-Color' if data else 'sRGB'; imgs[kind] = im
    bpy.ops.object.select_all(action='DESELECT'); ob.select_set(True); lo.select_set(True); bpy.context.view_layer.objects.active = lo
    bk = sc.render.bake; bk.use_selected_to_active = True; bk.cage_extrusion = 0.08; bk.max_ray_distance = 0.25; bk.margin = 8
    t.image = imgs['kleur']; sc.cycles.samples = 2; bpy.ops.object.bake(type='DIFFUSE', pass_filter={'COLOR'})
    t.image = imgs['plooien']; bpy.ops.object.bake(type='NORMAL')
    for k, im in imgs.items(): im.filepath_raw = f'{out}/rots{seed}_{k}.png'; im.file_format = 'PNG'; im.save()
    # materiaal van de lichte versie: de gebakken plaatjes
    p = nt.nodes['Principled BSDF']; nt.links.new(t.outputs[0], p.inputs['Base Color']); t.image = imgs['kleur']
    tn = nt.nodes.new('ShaderNodeTexImage'); tn.image = imgs['plooien']; nm = nt.nodes.new('ShaderNodeNormalMap'); nt.links.new(tn.outputs[0], nm.inputs['Color']); nt.links.new(nm.outputs[0], p.inputs['Normal']); p.inputs['Roughness'].default_value = 0.88
    for im in imgs.values(): im.pack()
    ob.hide_render = True; ob.hide_set(True)
    print('rots', seed, 'driehoeken', sum(len(p.vertices) - 2 for p in lo.data.polygons))
    return lo
los = [make(1, 1.25, 1.0, 0.8), make(2, 1.0, 1.3, 0.62), make(3, 0.9, 0.95, 1.05)]
for i, lo in enumerate(los):
    bpy.ops.object.select_all(action='DESELECT'); lo.select_set(True); bpy.context.view_layer.objects.active = lo
    bpy.ops.export_scene.gltf(filepath=f'{out}/rots{i + 1}.glb', export_format='GLB', use_selection=True, export_tangents=False, export_apply=True, export_image_format='WEBP', export_image_quality=85)
# kijkplaatje: de drie lichte rotsen naast elkaar in avondlicht
for i, lo in enumerate(los): lo.location.x = (i - 1) * 3.0
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam; cam.location = (0, -9, 2.2); cam.rotation_euler = (math.radians(80), 0, 0); cam.data.lens = 40
sun = bpy.data.objects.new('sun', bpy.data.lights.new('sun', 'SUN')); sc.collection.objects.link(sun); sun.data.energy = 4; sun.data.color = (1, 0.8, 0.58); sun.rotation_euler = (math.radians(68), 0, math.radians(-55))
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (0.5, 0.63, 1, 1); w.node_tree.nodes['Background'].inputs[1].default_value = 0.9
sc.cycles.samples = 24; sc.render.resolution_x = 1100; sc.render.resolution_y = 420; sc.render.filepath = f'{out}/rotsen_kijk.png'; bpy.ops.render.render(write_still=True)
print('klaar')
