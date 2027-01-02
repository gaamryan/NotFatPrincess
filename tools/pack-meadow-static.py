"""Pack static Meshy GLBs for the vertical slice without changing polygon count.
Usage: python tools/pack-meadow-static.py. Inputs are in refinement/round2.
Texture payloads are downsampled for runtime, not regenerated. Original files remain intact.
"""
from pathlib import Path
from io import BytesIO
from PIL import Image
import json,struct
root=Path.cwd()
src=root/'refinement/round2'
out=root/'public/assets/meadow'
assets={n:'landmarks' for n in ['cake-stand','hat-machine','oak-grove','throne']}
assets.update({n:'royals' for n in ['prince','king','queen','princess-t4']})
meta={}
for name,folder in assets.items():
 path=src/'cleaned'/f'{name}-raw.glb'
 if not path.exists():path=src/f'{name}-raw.glb'
 if not path.exists():continue
 b=path.read_bytes();magic,ver,total,jlen,jtype=struct.unpack_from('<5I',b)
 d=json.loads(b[20:20+jlen]);old=b[28+jlen:]
 images={im['bufferView']:im for im in d.get('images',[]) if 'bufferView' in im}
 payload=bytearray()
 for index,v in enumerate(d['bufferViews']):
  start=v.get('byteOffset',0);blob=old[start:start+v['byteLength']]
  if index in images:
   im=Image.open(BytesIO(blob)).convert('RGB');im.thumbnail((1024,1024) if folder=='royals' else (768,768),Image.Resampling.LANCZOS)
   temp=BytesIO();im.save(temp,'JPEG',quality=88,subsampling=0,optimize=True)
   blob=temp.getvalue();images[index]['mimeType']='image/jpeg'
  while len(payload)%4:payload.append(0)
  v['byteOffset']=len(payload);v['byteLength']=len(blob);payload.extend(blob)
 while len(payload)%4:payload.append(0)
 d['buffers'][0]['byteLength']=len(payload)
 j=json.dumps(d,separators=(',',':')).encode();j+=b' '*(-len(j)%4)
 target=out/folder/f'{name}.glb';target.parent.mkdir(exist_ok=True)
 target.write_bytes(struct.pack('<5I',magic,ver,12+8+len(j)+8+len(payload),len(j),jtype)+j+struct.pack('<2I',len(payload),0x004e4942)+payload)
 tris=0
 mins=[100,100,100];maxs=[-100,-100,-100]
 for m in d['meshes']:
  for p in m['primitives']:
   tris+=d['accessors'][p['indices']]['count']//3 if 'indices' in p else d['accessors'][p['attributes']['POSITION']]['count']//3
   a=d['accessors'][p['attributes']['POSITION']]
   for k in range(3):mins[k]=min(mins[k],a['min'][k]);maxs[k]=max(maxs[k],a['max'][k])
 meta[name]={'path':str(target.relative_to(root)),'bytes':target.stat().st_size,'triangles':tris,'bounds':[round(maxs[i]-mins[i],4) for i in range(3)]}
 print(name,meta[name])
(root/'refinement/round2/asset-measurements.json').write_text(json.dumps(meta,indent=2))
