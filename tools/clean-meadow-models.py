"""Clean disconnected motion marks from the generated static meshes and mirror the good five-finger Princess hand.
Inputs are original downloaded GLBs in refinement/round2. Never overwrite original generations.
Outputs are clean GLBs under refinement/round2/cleaned, ready for pack-meadow-static.py.
"""
import bpy,bmesh
from pathlib import Path
from mathutils import Vector,Matrix
root=Path.cwd();folder=root/'refinement/round2';clean=folder/'cleaned';clean.mkdir(exist_ok=True)
for name in ['cake-stand','hat-machine','oak-grove','throne','prince','king','queen','princess-t4']:
 f=folder/f'{name}-raw.glb'
 if not f.exists():continue
 bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=str(f));o=next(o for o in bpy.context.scene.objects if o.type=='MESH')
 # Work in Blender world coords (X horizontal, -Y toward the viewer, Z up).
 bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o;bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
 bm=bmesh.new();bm.from_mesh(o.data);bmesh.ops.remove_doubles(bm,verts=list(bm.verts),dist=.00004)
 todo=set(bm.verts);parts=[]
 while todo:
  v=todo.pop();part=[v]
  for v in part:
   for e in v.link_edges:
    other=e.other_vert(v)
    if other in todo:todo.remove(other);part.append(other)
  parts.append(part)
 remove=[]
 for p in parts:
  mi=[min(v.co[i] for v in p) for i in range(3)];ma=[max(v.co[i] for v in p) for i in range(3)];dx,dy,dz=[ma[i]-mi[i] for i in range(3)];n=len(p)
  # Explicitly identified detached 2D concept embellishments only.
  bad= (name=='cake-stand' and mi[2]>.27 and ma[0]<-.23 and n<100) or (name=='hat-machine' and mi[2]>.19 and mi[1]>.07 and n<=126) or (name=='oak-grove' and n<16) or (name=='prince' and n<60 and ((dy<.04 and mi[2]>.04))) or (name=='king' and ((n<=26 and mi[0]<-.35 and mi[2]>.15) or (dz<.01 and dx>.75 and dy>.75))) or (name=='queen' and n<40 and dy<.06 and mi[2]>.05 and (mi[0]<-.16 or mi[0]>.16))
  if bad:remove.extend(p)
 if remove:bmesh.ops.delete(bm,geom=remove,context='VERTS')
 bm.to_mesh(o.data);bm.free();o.data.update()
 if name=='princess-t4':
  # Mirror the complete, correctly shaped five-digit hand on the other side.
  # Keep the original hand's UVs and skin texture, clip it at the wrist, and
  # overlap the replacement with the cuff to avoid a visible cut seam.
  hand=o.copy();hand.data=o.data.copy();bpy.context.collection.objects.link(hand);hand.name='Five-digit anatomical mirror • corrected hand'
  hb=bmesh.new();hb.from_mesh(hand.data)
  def left(v):
   x,y,z=v.co
   return z>.108 and z<.306 and x<(-.315+.43*(z-.16)) and -.18<y<.12
  bmesh.ops.delete(hb,geom=[v for v in hb.verts if not left(v)],context='VERTS')
  hb.transform(Matrix.Scale(-1,4,Vector((1,0,0))))
  # Measured cuff-center offset from the original front/side mesh.
  hb.transform(Matrix.Translation(Vector((-.047,.036,-.004))))
  bmesh.ops.reverse_faces(hb,faces=list(hb.faces));hb.to_mesh(hand.data);hb.free();hand.data.update()
  rb=bmesh.new();rb.from_mesh(o.data)
  def right(v):
   x,y,z=v.co
   return z>.137 and z<.30 and x>(.313-.46*(z-.16)) and -.16<y<.14
  bmesh.ops.delete(rb,geom=[v for v in rb.verts if right(v)],context='VERTS')
  rb.to_mesh(o.data);rb.free();o.data.update()
  print('Princess corrected mirrored digits',len(hand.data.vertices),flush=True)
 bpy.ops.export_scene.gltf(filepath=str(clean/f'{name}-raw.glb'),export_format='GLB',export_apply=False,export_yup=True)
 print(name,'removed artifact vertices',len(remove),flush=True)
