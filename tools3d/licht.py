# Maakt een 3D-model lichter om te downloaden (25 dec): kleinere plaatjes en kortere getallen, zelfde vorm. Het eerste openen haalde 10,6 MB op, waarvan 3,2 MB voor één mannetje.
#   python3 tools3d/licht.py <in.glb> <uit.glb> [plaatje=maat[:kwaliteit]] ...      plaatje = een stuk van de naam, bv.  kleur=1024:88 plooien=512:80
# Getallen: plaats en uv in 16 bits, richting en gewichten in 8 bits. src/uitpak.js zet ze bij het laden terug in gewone getallen (mesh.extras.q = [schaal, x, y, z]); het verschil is hoogstens 0,02 mm.
import json, struct, sys, io
import numpy as np
from PIL import Image

src, dst, *maten = sys.argv[1:]
maat = {k: (int(v.split(':')[0]), int(v.split(':')[1]) if ':' in v else 86) for k, v in (m.split('=') for m in maten)}
b = open(src, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + n]); bin0 = b[20 + n + 8:]
SOORT = {5121: np.uint8, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}; BREED = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}
def lees(i):
    a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]; d = np.dtype(SOORT[a['componentType']]); w = BREED[a['type']]; o = v.get('byteOffset', 0) + a.get('byteOffset', 0); st = v.get('byteStride') or d.itemsize * w
    if st == d.itemsize * w: return np.frombuffer(bin0, d, a['count'] * w, o).reshape(-1, w).copy()
    return np.stack([np.frombuffer(bin0, d, w, o + k * st) for k in range(a['count'])])
stukken, views, acc = [], [], []
def view(data, doel=None, stap=None):
    pos = sum(len(s) for s in stukken); stukken.append(data + b'\0' * (-len(data) % 4)); v = {'buffer': 0, 'byteOffset': pos, 'byteLength': len(data)}
    if doel: v['target'] = doel
    if stap: v['byteStride'] = stap
    views.append(v); return len(views) - 1
def zet(arr, ct, typ, norm=False, doel=34962, mm=False):   # arr: [n, w]; hoekpunten aangevuld tot een veelvoud van vier bytes
    w = arr.shape[1]; d = np.dtype(SOORT.get(ct) or {5120: np.int8, 5122: np.int16}[ct]); vol = -(-w * d.itemsize // 4) * 4 // d.itemsize if doel == 34962 else w; r = np.zeros((len(arr), vol), d); r[:, :w] = arr
    a = {'bufferView': view(r.tobytes(), doel, vol * d.itemsize if doel == 34962 else None), 'componentType': ct, 'count': len(arr), 'type': typ}
    if norm: a['normalized'] = True
    if mm: a['min'] = [int(x) for x in arr.min(0)]; a['max'] = [int(x) for x in arr.max(0)]
    acc.append(a); return len(acc) - 1
gedaan = {}
for m in j['meshes']:
    P = [p['attributes']['POSITION'] for p in m['primitives']]; alle = np.concatenate([lees(i) for i in P]); lo = alle.min(0); s = float((alle.max(0) - lo).max()) or 1.0; m.setdefault('extras', {})['q'] = [s, *[float(x) for x in lo]]
    for p in m['primitives']:
        at = p['attributes']; key = json.dumps([at, p.get('indices')])
        if key in gedaan: p['attributes'], ix = gedaan[key]; p.update({'indices': ix} if ix is not None else {}); continue
        nu = {}
        for k, i in at.items():
            x = lees(i); ct = j['accessors'][i]['componentType']
            if k == 'POSITION': nu[k] = zet(np.round((x - lo) / s * 65535).astype(np.uint16), 5123, 'VEC3', True, mm=True)
            elif k == 'NORMAL': y = x / np.maximum(1e-9, np.linalg.norm(x, axis=1, keepdims=True)); nu[k] = zet(np.round(y * 127).astype(np.int8), 5120, 'VEC3', True)
            elif k.startswith('TEXCOORD') and ct == 5126 and x.min() >= 0 and x.max() <= 1: nu[k] = zet(np.round(x * 65535).astype(np.uint16), 5123, 'VEC2', True)
            elif k == 'WEIGHTS_0' and ct == 5126:
                w8 = np.floor(x * 255).astype(np.int32); rest = 255 - w8.sum(1); w8[np.arange(len(w8)), x.argmax(1)] += rest; nu[k] = zet(np.clip(w8, 0, 255).astype(np.uint8), 5121, 'VEC4', True)
            else: a = j['accessors'][i]; nu[k] = zet(x, ct, a['type'], a.get('normalized', False))
        ix = None
        if 'indices' in p: x = lees(p['indices']); ix = zet(x.astype(np.uint16) if x.max() < 65535 else x, 5123 if x.max() < 65535 else 5125, 'SCALAR', doel=34963)
        gedaan[key] = (nu, ix); p['attributes'] = nu
        if ix is not None: p['indices'] = ix
for s in j.get('skins', []): i = s['inverseBindMatrices']; acc.append({'bufferView': view(lees(i).tobytes()), 'componentType': 5126, 'count': j['accessors'][i]['count'], 'type': 'MAT4'}); s['inverseBindMatrices'] = len(acc) - 1
for im in j.get('images', []):
    v = j['bufferViews'][im['bufferView']]; d = bin0[v.get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']]; naam = im.get('name') or ''
    for k, (px, q) in maat.items():
        if k in naam or k == '*':
            p = Image.open(io.BytesIO(d)); f = min(1, px / max(p.size)); p = p.resize((round(p.size[0] * f), round(p.size[1] * f)), Image.LANCZOS) if f < 1 else p; o = io.BytesIO(); p.save(o, 'WEBP', quality=q, method=6)
            if len(o.getvalue()) < len(d): d = o.getvalue()
            break
    im['bufferView'] = view(d)
j['accessors'], j['bufferViews'] = acc, views; data = b''.join(stukken); j['buffers'] = [{'byteLength': len(data)}]
for k in ('extensionsUsed', 'extensionsRequired'): j[k] = sorted({*j.get(k, []), 'KHR_mesh_quantization'})
t = json.dumps(j, separators=(',', ':')).encode(); t += b' ' * (-len(t) % 4)
open(dst, 'wb').write(struct.pack('<4sII', b'glTF', 2, 12 + 8 + len(t) + 8 + len(data)) + struct.pack('<I4s', len(t), b'JSON') + t + struct.pack('<I4s', len(data), b'BIN\0') + data)
import gzip; print(src.split('/')[-1], len(b) // 1024, 'KB ->', dst.split('/')[-1], len(open(dst, 'rb').read()) // 1024, 'KB, onderweg (gzip)', len(gzip.compress(b, 6)) // 1024, '->', len(gzip.compress(open(dst, 'rb').read(), 6)) // 1024, 'KB')
