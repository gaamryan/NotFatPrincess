"""Replace malformed hands with the precedent's verified unified five-digit hand topology.
Applies only to Necromancer, Goblin base, and Royal Chef (missing articulation).
Original playable GLBs remain intact. Retains body rigs and locomotion.
"""
import bpy,bmesh,json,math
from pathlib import Path
from mathutils import Vector
root=Path.cwd();base=root/'public/assets/meadow';out=root/'refinement/round2/hand-repair';out.mkdir(exist_ok=True,parents=True)
digits=['Thumb','Index','Middle','Ring','Pinky']
bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=str(base/'warrior-refined.glb'))
donor=next(o for o in bpy.context.scene.objects if o.type=='MESH' and 'unified five-digit' in o.name);arm=next(o for o in bpy.context.scene.objects if o.type=='ARMATURE')
dverts=[tuple(v.co) for v in donor.data.vertices];dfaces=[tuple(p.vertices) for p in donor.data.polygons];dw=[[(donor.vertex_groups[g.group].name,g.weight) for g in v.groups] for v in donor.data.vertices]
dbones={b.name:(tuple(b.head_local),tuple(b.tail_local)) for b in arm.data.bones if any('Hand'+d in b.name for d in digits)}
dwrist={side:Vector(arm.data.bones['mixamorig:'+side+'Hand'].head_local) for side in ['Left','Right']}
settings={
 'necromancer':((.79,.79,.78),(.68,.54,.38)),
 'race-goblin':((.98,1.02,.70),(.24,.36,.075)),
 'royalChef':((.91,.84,.73),(.55,.22,.055)),
}
def activate(ob):
 bpy.ops.object.select_all(action='DESELECT');ob.select_set(True);bpy.context.view_layer.objects.active=ob
for name,(scale,color) in settings.items():
 bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=str(base/f'{name}.glb'))
 a=next(o for o in bpy.context.scene.objects if o.type=='ARMATURE');body=next(o for o in bpy.context.scene.objects if o.type=='MESH' and any(m.type=='ARMATURE' for m in o.modifiers));a.data.pose_position='REST'
 tw={side:Vector(a.data.bones['mixamorig:'+side+'Hand'].head_local) for side in ['Left','Right']}
 def tr(p,side):
  v=Vector(p)-dwrist[side];return tw[side]+Vector(tuple(v[i]*scale[i] for i in range(3)))
 # Cut at wrist, preserving cuff/forearm and existing UV/weights.
 bm=bmesh.new();bm.from_mesh(body.data)
 for side,sgn in [('Left',1),('Right',-1)]:
  cut=tw[side].x + sgn*.004
  bmesh.ops.bisect_plane(bm,geom=list(bm.verts)+list(bm.edges)+list(bm.faces),dist=.000005,plane_co=(cut,0,0),plane_no=(sgn,0,0),clear_outer=True,clear_inner=False)
 bm.to_mesh(body.data);bm.free();body.data.update()
 activate(a);bpy.ops.object.mode_set(mode='EDIT');eb=a.data.edit_bones
 for side in ['Left','Right']:
  for d in digits:
   parent=eb['mixamorig:'+side+'Hand']
   for k in range(1,4):
    bn='mixamorig:'+side+'Hand'+d+str(k);b=eb.get(bn) or eb.new(bn);h,t=dbones[bn];b.head=tr(h,side);b.tail=tr(t,side);b.parent=parent;b.use_connect=False;b.use_deform=True;b.roll=0;parent=b
 bpy.ops.object.mode_set(mode='OBJECT')
 # Remove inherited malformed finger animation curves, leave locomotion and all other rig tracks.
 for act in bpy.data.actions:
  for fc in list(act.fcurves):
   if any('Hand'+d in fc.data_path for d in digits):act.fcurves.remove(fc)
 # Same unified donor surface/normalized weights, conformed to wrist dimensions.
 vs=[];sides=[]
 for p in dverts:
  side='Left' if p[0]>0 else 'Right';sides.append(side);vs.append(tuple(tr(p,side)))
 me=bpy.data.meshes.new(name+' five-digit hands');me.from_pydata(vs,[],dfaces);me.update();ob=bpy.data.objects.new(name+' • five-digit skin',me);bpy.context.collection.objects.link(ob)
 for p in me.polygons:p.use_smooth=True
 m=bpy.data.materials.new(name+' editable skin');m.use_nodes=True;m.diffuse_color=(*color,1);pr=m.node_tree.nodes.get('Principled BSDF');pr.inputs['Base Color'].default_value=(*color,1);pr.inputs['Roughness'].default_value=.82;ob.data.materials.append(m)
 groups={}
 for i,weights in enumerate(dw):
  for bone,w in weights:
   if w<1e-6:continue
   if bone not in groups:groups[bone]=ob.vertex_groups.new(name=bone)
   groups[bone].add([i],w,'REPLACE')
 ob.parent=a;mod=ob.modifiers.new('Five-digit hand deformation','ARMATURE');mod.object=a;mod.use_deform_preserve_volume=True
 uv=me.uv_layers.new(name='UVMap')
 for poly in me.polygons:
  for li in poly.loop_indices:uv.data[li].uv=(.5,.5)
 for name_attr,val in [('InkWidth',.43),('FaceHatch',.7)]:
  attr=me.attributes.new(name_attr,'FLOAT','POINT')
  for v in attr.data:v.value=val
 # Short overlap cuff makes the wrist join deliberate; weights stay on the hand.
 # Necro has ragged charcoal wraps; Goblin wears leather; Chef has cream cuffs.
 cuff_color={'necromancer':(.105,.045,.09),'race-goblin':(.17,.09,.045),'royalChef':(.81,.67,.42)}[name]
 cm=bpy.data.materials.new(name+' wrist bindings');cm.use_nodes=True;cm.diffuse_color=(*cuff_color,1);cm.node_tree.nodes.get('Principled BSDF').inputs['Base Color'].default_value=(*cuff_color,1)
 for side,sign in [('Left',1),('Right',-1)]:
  h=tw[side];v=[];faces=[];N=16
  for dx,ry,rz in [(-.015,.041,.031),(-.008,.045,.033),(.008,.045,.033),(.018,.040,.031)]:
   for j in range(N):
    t=j*math.tau/N;v.append((h.x+sign*dx,h.y+ry*math.cos(t),h.z+rz*math.sin(t)))
  for k in range(3):
   for j in range(N):faces.append((k*N+j,k*N+(j+1)%N,(k+1)*N+(j+1)%N,(k+1)*N+j))
  faces.extend([tuple(reversed(range(N))),tuple(range(3*N,4*N))])
  mesh=bpy.data.meshes.new(side+' cuff');mesh.from_pydata(v,[],faces);mesh.update();cuff=bpy.data.objects.new(side+' wrist binding',mesh);bpy.context.collection.objects.link(cuff);mesh.materials.append(cm)
  bm=bmesh.new();bm.from_mesh(mesh);bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces));bm.to_mesh(mesh);bm.free()
  for f in mesh.polygons:f.use_smooth=True
  uv=mesh.uv_layers.new(name='UVMap')
  for f in mesh.polygons:
   for li in f.loop_indices:uv.data[li].uv=(.5,.5)
  g=cuff.vertex_groups.new(name='mixamorig:'+side+'Hand');g.add(list(range(len(v))),1,'REPLACE');cuff.parent=a;mod=cuff.modifiers.new('Wrist deformation','ARMATURE');mod.object=a
 a.data.pose_position='POSE';bpy.context.view_layer.update()
 bpy.ops.export_scene.gltf(filepath=str(out/f'{name}-hands.glb'),export_format='GLB',export_yup=True,export_animations=True,export_animation_mode='ACTIONS')
 print('REPAIRED',name,'hand vertices',len(vs),'bones',len(a.data.bones),flush=True)
