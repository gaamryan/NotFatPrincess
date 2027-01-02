"""Blender 4.3+ — run from repository root:
blender -b -t 2 --python tools/refine-meadow-characters.py
Source GLBs remain unchanged. Output -refined.glb variants.
"""
import bpy, math, json
from pathlib import Path
from mathutils import Vector, Quaternion, Matrix
ROOT=Path.cwd(); (ROOT/'refinement').mkdir(exist_ok=True); OUT=ROOT/'public/assets/meadow'
TIMINGS=json.loads((ROOT/'src/meadow/combatTiming.json').read_text())
FPS=30
DIGITS=['Thumb','Index','Middle','Ring','Pinky']
CLIP_NAMES={'standard':'Standard','charged':'Charged','secondary':'Secondary','secondaryCharge':'SecondaryCharge','special':'Special'}
def material(name,col):
 m=bpy.data.materials.new(name);m.diffuse_color=(*col,1);m.use_nodes=True
 p=m.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=(*col,1);p.inputs['Roughness'].default_value=.78
 return m
def mesh(name,verts,faces,m):
 me=bpy.data.meshes.new(name);me.from_pydata(verts,[],faces);me.update();o=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(o);o.data.materials.append(m)
 import bmesh
 bm=bmesh.new();bm.from_mesh(me);bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces));bm.to_mesh(me);bm.free()
 return o
def slab(name,poly,z0,z1,m):
 n=len(poly);return mesh(name,[(x,y,z) for z in [z0,z1] for x,y in poly],[tuple(range(n-1,-1,-1)),tuple(range(n,2*n))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)],m)
def cylinder(name,y,length,r,m,verts=10):
 bpy.ops.mesh.primitive_cylinder_add(vertices=verts,radius=r,depth=length,location=(0,y,0),rotation=(math.pi/2,0,0));o=bpy.context.object;o.name=name;o.data.materials.append(m);return o
def orb(name,x,y,z,r,m):
 bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2,radius=r,location=(x,y,z));o=bpy.context.object;o.name=name;o.data.materials.append(m);return o
def join_palette(parts,name):
 bpy.ops.object.select_all(action='DESELECT')
 for o in parts:o.select_set(True)
 bpy.context.view_layer.objects.active=parts[0];bpy.ops.object.join();o=parts[0];o.name=name
 bpy.context.scene.cursor.location=(0,0,0);bpy.ops.object.origin_set(type='ORIGIN_CURSOR');bpy.ops.object.transform_apply(location=False,rotation=True,scale=True)
 # Each material gets a padded tile. Use color-space conversion for linear RGB -> sRGB atlas.
 cols=[m.diffuse_color[:] for m in o.data.materials];n=64
 img=bpy.data.images.new(name+' atlas',width=n,height=n,alpha=True)
 px=[]
 for y in range(n):
  for x in range(n):px.extend(cols[min((y//16)*4+x//16,len(cols)-1)])
 img.pixels.foreach_set(px);img.update();img.filepath_raw=str(ROOT/'refinement'/('atlas-'+name.replace(' ','-')+'.png'));img.file_format='PNG';img.save();img.pack()
 uv=o.data.uv_layers.active or o.data.uv_layers.new(name='UVMap')
 for p in o.data.polygons:
  idx=p.material_index
  for i in p.loop_indices:uv.data[i].uv=((idx%4+.5)/4,(idx//4+.5)/4)
 m=bpy.data.materials.new(name+' palette');m.use_nodes=True;p=m.node_tree.nodes.get('Principled BSDF');p.inputs['Roughness'].default_value=.78;t=m.node_tree.nodes.new('ShaderNodeTexImage');t.image=img;t.interpolation='Closest';m.node_tree.links.new(t.outputs['Color'],p.inputs['Base Color'])
 o.data.materials.clear();o.data.materials.append(m)
 for p in o.data.polygons:p.material_index=0
 return o
def make_equipment(kind):
 dark=material('Iron ink',(.055,.035,.075));steel=material('Blade slate',(.30,.36,.43));edge=material('Blade glint',(.78,.86,.90));brass=material('Antique gold',(.73,.31,.045));leather=material('Bound leather',(.18,.075,.03));wrap=material('Grip wrap',(.36,.17,.07));light=material('Sunlight gold',(1,.7,.16));gem=material('Honey miracle',(1,.86,.40));wood=material('Crooked ash',(.22,.10,.035))
 if kind=='ninja':
  parts=[cylinder('hilt',0,.118,.013,leather),cylinder('pommel',.071,.019,.021,brass,8),cylinder('collar',-.066,.022,.021,dark)]
  for y in [-.047,-.025,-.003,.019,.041]:parts.append(cylinder('binding',y,.006,.0145,wrap))
  parts.append(slab('guard',[(-.063,-.056),(-.054,-.084),(-.022,-.078),(0,-.091),(.022,-.078),(.054,-.084),(.063,-.056)],-.013,.013,brass))
  poly=[(-.024,-.083),(-.041,-.16),(-.05,-.25),(-.025,-.326),(.016,-.377),(.040,-.29),(.030,-.2),(.025,-.086)]
  parts.extend([slab('sharpened outline',poly,-.006,.006,edge),slab('curved blade face',[(x*.75,y*.96) for x,y in poly],-.011,.011,steel)])
  return join_palette(parts,'Ninja crescent blade')
 parts=[cylinder('staff lower shaft',.18,.38,.018,wood,12),cylinder('staff upper shaft',-.24,.47,.020,wood,12),cylinder('foot cap',.385,.05,.025,brass,10),cylinder('staff grip',0,.14,.023,leather)]
 for y in [-.05,-.025,0,.025,.05]:parts.append(cylinder('grip thread',y,.008,.024,wrap))
 for y in [-.08,.08,-.42,-.48,.35]:parts.append(cylinder('brass band',y,.024,.027,brass,12))
 # crescent silhouette around a honey-colored orb; scalloped rays and asymmetry match the concept.
 center=Vector((0,-.57));outer=[];inner=[]
 for i in range(17):
  a=math.radians(33+300*i/16);outer.append((.106*math.cos(a),center.y+.106*math.sin(a)))
 for i in reversed(range(17)):
  a=math.radians(33+300*i/16);inner.append((.071*math.cos(a),center.y+.071*math.sin(a)))
 parts.append(slab('crescent frame',outer+inner,-.024,.024,brass));parts.append(orb('miracle stone',0,-.57,0,.057,gem))
 for angle in [70,146,226,290]:
  a=math.radians(angle);x=.109*math.cos(a);y=-.57+.109*math.sin(a);parts.append(orb('brass flare',x,y,0,.017,light))
 return join_palette(parts,'Priest crescent staff')

def refine(kind):
 bpy.ops.wm.read_factory_settings(use_empty=True)
 bpy.ops.import_scene.gltf(filepath=str(OUT/f'{kind}.glb'))
 s=bpy.context.scene;old_fps=s.render.fps
 arm=next(o for o in s.objects if o.type=='ARMATURE')
 # Use original action data as baseline, never an imported T-pose as a moving animation.
 originals=list(bpy.data.actions);walk=next(a for a in originals if 'walk' in a.name.lower());walk.name='Walk';run=next((a for a in originals if 'run' in a.name.lower()),None)
 if run:run.name='Run'
 old_guard=next((a for a in originals if 'guard' in a.name.lower()),None)
 if old_guard:old_guard.name='LegacyGuard'
 arm.animation_data.action=None
 for tr in list(arm.animation_data.nla_tracks):arm.animation_data.nla_tracks.remove(tr)
 def bone(label):return arm.pose.bones.get('mixamorig:'+label)
 def update():bpy.context.view_layer.update()
 def reset():
  for p in arm.pose.bones:p.rotation_mode='QUATERNION';p.matrix_basis.identity()
  update()
 reset()
 def aim(label,direction):
  p=bone(label)
  if not p:return
  current=p.matrix.to_quaternion(); axis=current@Vector((0,1,0)); desired=Vector(direction).normalized()
  delta=axis.rotation_difference(desired)
  p.rotation_quaternion=(p.rotation_quaternion @ (current.inverted()@delta@current)).normalized();update()
 def wrist(side,desired):
  p=bone(side+'Hand');current=p.matrix.to_quaternion()
  blade_local=p.bone.matrix_local.to_quaternion().inverted()@Vector((0,-1,0))
  axis=current@blade_local
  q=axis.rotation_difference(Vector(desired).normalized())
  p.rotation_quaternion=(p.rotation_quaternion@(current.inverted()@q@current)).normalized();update()
 def grip(side,amount=1):
  for digit in DIGITS:
   chain=[p for p in arm.pose.bones if (side+'Hand'+digit) in p.name]
   for i,p in enumerate(chain):
    t=(p.bone.tail_local-p.bone.head_local).normalized()
    target=Vector((0,1,-.30)) if digit=='Thumb' else Vector((0,0,-1))
    cross=t.cross(target)
    if cross.length<.001:continue
    axis=p.bone.matrix_local.to_3x3().inverted()@cross.normalized()
    ang=([16,19,15] if digit=='Thumb' else ([38,58,34] if len(chain)==3 else [38,57]))[min(i,2)]
    p.rotation_quaternion=Quaternion(axis,math.radians(ang*amount))
  update()
 if kind!='warrior':
  # center of handle in rest space uses measured wrist and knuckle locations, not a wrist origin guess.
  for side in (['Left','Right'] if kind=='ninja' else ['Right']):
   prop=make_equipment(kind);prop.name+=(' '+side if kind=='ninja' else '')
   p=bone(side+'Hand');knuckles=[bone(side+'Hand'+d+'1').bone.head_local for d in DIGITS[1:]]
   knuckle=sum(knuckles,Vector())/4;wrist_base=p.bone.head_local
   center=wrist_base.lerp(knuckle,.83);center.z-=.023 if kind=='ninja' else .027
   prop.parent=arm;prop.parent_type='BONE';prop.parent_bone=p.name;prop.matrix_world=Matrix.Translation(center);update()
   print('GRIP',kind,side,tuple(round(v,5) for v in center),flush=True)
 def carry():
  if kind=='warrior':
   aim('RightArm',(-.62,-.08,-.78));aim('RightForeArm',(-.12,-.88,.32));aim('LeftArm',(.68,-.22,-.70));aim('LeftForeArm',(.12,-.83,.42));wrist('Right',(-.12,-.35,.93));wrist('Left',(0,-.12,.99));grip('Right');grip('Left')
  elif kind=='ninja':
   aim('RightArm',(-.53,.02,-.85));aim('LeftArm',(.53,.02,-.85));aim('RightForeArm',(-.38,-.83,.23));aim('LeftForeArm',(.38,-.83,.23));wrist('Right',(-.53,-.8,.20));wrist('Left',(.53,-.8,.20));grip('Right');grip('Left')
  else:
   aim('RightArm',(-.61,-.03,-.79));aim('RightForeArm',(-.22,-.68,.70));wrist('Right',(0,0,1));grip('Right');aim('LeftArm',(.56,-.10,-.82));aim('LeftForeArm',(.15,-.90,.18));grip('Left',.2)
 def torso(x=0,z=0):
  p=bone('Spine');p.rotation_quaternion=Quaternion((1,0,0),math.radians(x))@Quaternion((0,1,0),math.radians(z));update()
 def attack_pose(slot,phase):
  carry()
  if phase=='ready':return
  if phase=='windup':
   torso(-8,-16 if kind!='priest' else -8)
   aim('RightArm',(-.8,.22,.43));aim('RightForeArm',(-.11,.32,.95));wrist('Right',(0,.1,1))
   if kind=='ninja':aim('LeftArm',(.83,.25,.3));aim('LeftForeArm',(.32,-.35,.86));wrist('Left',(.3,.15,.94))
   if kind=='priest' and slot in ('secondary','secondaryCharge','special'):aim('LeftArm',(.82,-.12,.56));aim('LeftForeArm',(.10,-.38,.92));grip('Left',.0)
   return
  torso(13,17)
  if kind=='warrior' and slot in ('secondary','secondaryCharge'):
   aim('LeftArm',(.17,-.95,-.10));aim('LeftForeArm',(-.12,-.97,.08));wrist('Left',(0,-.1,.99))
  elif kind=='priest' and slot in ('secondary','secondaryCharge','special'):
   aim('RightArm',(-.45,-.45,.76));aim('RightForeArm',(-.2,-.35,.92));wrist('Right',(0,-.1,.99));aim('LeftArm',(.45,-.88,.2));aim('LeftForeArm',(.2,-.95,.18));grip('Left',0);torso(-5,0)
  elif kind=='ninja' and slot in ('secondary','secondaryCharge'):
   aim('RightArm',(-.55,.45,-.70));aim('LeftArm',(.55,.45,-.70));aim('RightForeArm',(-.2,.85,-.12));aim('LeftForeArm',(.2,.85,-.12));wrist('Right',(0,.95,-.2));wrist('Left',(0,.95,-.2));torso(22,0)
  else:
   aim('RightArm',(-.10,-.94,-.31));aim('RightForeArm',(.36,-.87,-.24));wrist('Right',(.35,-.91,-.18))
   if kind=='ninja' or slot=='special':aim('LeftArm',(.16,-.94,.24));aim('LeftForeArm',(-.38,-.87,.22));wrist('Left',(-.45,-.87,.2))
  grip('Right');grip('Left',0 if kind=='priest' and slot in ('secondary','secondaryCharge','special') else 1)
 def key(action,frame):
  for p in arm.pose.bones:
   p.keyframe_insert('rotation_quaternion',frame=frame,group=p.name);p.keyframe_insert('location',frame=frame,group=p.name);p.keyframe_insert('scale',frame=frame,group=p.name)
 def start_action(name):
  arm.animation_data.action=None;reset();a=bpy.data.actions.new(name);arm.animation_data.action=a;return a
 def finish(a):
  for f in a.fcurves:
   for k in f.keyframe_points:k.interpolation='LINEAR'
  arm.animation_data.action=None
 # Re-author the upper body on original walk, retain all leg motion / original animation frame rate.
 if kind!='warrior':
  existing=walk
  armed=existing.copy();existing.name='LegacyWalk';armed.name='Walk'
  arm.animation_data.action=armed
  for f in list(armed.fcurves):
   if any(('mixamorig:'+side+part) in f.data_path for side in ['Left','Right'] for part in ['Shoulder','Arm','ForeArm','Hand']):armed.fcurves.remove(f)
  for frame in [float(armed.frame_range[0]),float(armed.frame_range[1])]:
   s.frame_set(int(frame),subframe=frame%1);carry()
   for p in arm.pose.bones:
    if any((side+part) in p.name for side in ['Left','Right'] for part in ['Shoulder','Arm','ForeArm','Hand']):
     p.keyframe_insert('rotation_quaternion',frame=frame,group=p.name)
  arm.animation_data.action=None;walk=armed
 # Scale imported curves from original source FPS for accurate original duration.
 for a in [walk]+([run] if run else []):
  if old_fps!=FPS:
   for f in a.fcurves:
    for k in f.keyframe_points:k.co.x*=FPS/old_fps;k.handle_left.x*=FPS/old_fps;k.handle_right.x*=FPS/old_fps
    f.update()
 s.render.fps=FPS
 clips=[walk]+([run] if run else [])
 for slot,t in TIMINGS[kind].items():
  a=start_action(CLIP_NAMES[slot]);impact=t['impact']*FPS;end=t['duration']*FPS
  phases=[(0,'ready'),(impact*.56,'windup'),(impact,'impact'),(end*.88,'windup'),(end,'ready')] if impact>0 else [(0,'impact'),(end,'impact')]
  # no raised recovery windup; recover into carry.
  if impact>0:phases[-2]=(max(impact+.01,end*.80),'ready')
  for frame,phase in phases:reset();attack_pose(slot,phase);key(a,frame)
  finish(a);clips.append(a)
 for label,length in [('Idle',1.45),('Jump',.42),('Land',.24),('Hit',.22),('KO',.64)]:
  a=start_action(label)
  for f in [0,length*FPS*.5,length*FPS]:
   reset();carry();mid=f>0 and f<length*FPS
   if label=='Idle' and mid:torso(-2,0);bone('Head').rotation_quaternion=Quaternion((0,1,0),.045)
   if label=='Jump':torso(10 if mid else 0,0);aim('RightUpLeg',(-.05,-.38,-1));aim('LeftUpLeg',(.05,-.38,-1));aim('RightLeg',(0,.68,-1));aim('LeftLeg',(0,.68,-1))
   if label=='Land' and mid:torso(18,0)
   if label=='Hit' and mid:torso(-19,-12);bone('Head').rotation_quaternion=Quaternion((1,0,0),-.22)
   if label=='KO' and f>0:torso(36 if mid else 65,-20);aim('RightArm',(-.85,.1,-.35));aim('LeftArm',(.85,.1,-.35))
   key(a,f)
  finish(a);clips.append(a)
 # Pack source and prop textures. Export only character + props, retaining all original vertex groups.
 arm.animation_data.action=None
 for tr in list(arm.animation_data.nla_tracks):arm.animation_data.nla_tracks.remove(tr)
 for a in clips:
  tr=arm.animation_data.nla_tracks.new();tr.name=a.name;tr.strips.new(a.name,0,a)
 reset()
 bpy.ops.object.select_all(action='DESELECT')
 arm.select_set(True)
 for o in s.objects:
  if o.type=='MESH' and o.parent==arm:o.select_set(True)
 bpy.context.view_layer.objects.active=arm
 bpy.ops.file.pack_all()
 bpy.ops.export_scene.gltf(filepath=str(OUT/f'{kind}-refined.glb'),export_format='GLB',use_selection=True,export_animations=True,export_animation_mode='NLA_TRACKS',export_frame_range=False,export_force_sampling=False,export_skins=True,export_yup=True,export_apply=False,export_attributes=True,export_optimize_animation_size=True)
 print('EXPORTED',kind,[a.name for a in clips],flush=True)
for name in ['warrior','ninja','priest']:refine(name)
