// Tegels van de gouden pistes (goud.js): het gewone beeld van een piste in spiegelbeeld en in het licht van de gouden versie (paarse schaduw, oranje, crème).
//   node tools3d/goudtegel.mjs [piste,piste]     -> docs/assets/pistes/goud<piste>.webp (640 breed) en docs/assets/start/goud<piste>-k.webp (228 breed)
import { spawnSync } from 'node:child_process';
import { PISTES } from '../src/beker.js';
const root = new URL('../docs/assets/', import.meta.url).pathname, ids = process.argv[2] ? process.argv[2].split(',') : PISTES;
const r = spawnSync('python3', ['-c', `
import sys
from PIL import Image, ImageOps, ImageChops, ImageEnhance
P=[(0,(34,14,58)),(70,(104,46,120)),(118,(206,98,84)),(165,(255,170,72)),(215,(255,218,140)),(255,(255,246,214))]
def lut(k):
    l=[]
    for x in range(256):
        for (a,u),(b,v) in zip(P,P[1:]):
            if a<=x<=b: l.append(int(u[k]+(v[k]-u[k])*(x-a)/(b-a))); break
    return l
L=[lut(k) for k in range(3)]
def goud(a,i):
    a=a.convert('RGB')
    if i not in ('school','trex','schuur','oase','mais','fort','keuken','ijspal','onweer','slalom'): a=ImageOps.mirror(a)   # hier staat een bord in beeld: dat moet leesbaar blijven
    g=ImageOps.autocontrast(a.convert('L'),cutoff=1); m=Image.merge('RGB',[g.point(L[k]) for k in range(3)])
    # felle kleuren (jassen, rails, vlaggen) blijven een stuk zichzelf
    s=a.convert('HSV').split()[1].point(lambda v:int(min(1,max(0,(v-120)/110))*150)); w=ImageChops.multiply(a,Image.new('RGB',a.size,(255,214,170)))
    return ImageEnhance.Color(Image.composite(w,m,s)).enhance(1.12)
root=sys.argv[1]
for i in sys.argv[2].split(','):
    for f,t in ((f'pistes/{i}.webp',f'pistes/goud{i}.webp'),(f'start/{i}-k.webp',f'start/goud{i}-k.webp')): goud(Image.open(root+f),i).save(root+t,quality=74,method=6)
`, root, ids.join(',')], { stdio: 'inherit' });
if (r.status) process.exit(1); console.log(ids.length + ' gouden tegels');
