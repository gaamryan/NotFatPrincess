"""Render palm-side rest-pose inspection for every existing playable class and race base.
Run from project root with Blender. Produces visual QA + per-digit weighted vertex counts.
A chain count is diagnostic, not proof of finger geometry.
"""
import bpy,json
from pathlib import Path
from mathutils import Vector
root=Path.cwd(); output=root/'refinement/round2/hands';output.mkdir(parents=True,exist_ok=True)
names=['warrior-refined','ninja-refined','priest-refined','mage','necromancer','royalChef','race-beastfolk','race-dwarf','race-elf','race-goblin','race-orc']
report={}
for name in names:
 bpy.ops.wm.read_factory_settings(use_empty=True);path=root/'public/assets/meadow'/f'{name}.glb';corrected=path.with_name(name+'-hands.glb');bpy.ops.import_scene.gltf(filepath=str(corrected if corrected.exists() else path))
 arm=next(o for o in bpy.context.scene.objects if o.type=='ARMATURE');arm.data.pose_position='REST';bpy.context.view_layer.update()
 meshes=[o for o in bpy.context.scene.objects if o.type=='MESH' and any(m.type=='ARMATURE' for m in o.modifiers)]
 # Hide equipment (non-skinned) from anatomy audit only.
 for o in bpy.context.scene.objects:
  if o.type=='MESH' and o not in meshes:o.hide_render=True
 report[name]={}
 s=bpy.context.scene;s.render.engine='BLENDER_WORKBENCH';s.display.shading.light='STUDIO';s.display.shading.color_type='TEXTURE';s.display.shading.show_shadows=True;s.display.shading.show_cavity=True;s.display.shading.background_type='WORLD';s.world=bpy.data.worlds.new('World');s.world.color=(.35,.35,.35)
 s.render.resolution_x=s.render.resolution_y=400;s.render.resolution_percentage=100
 bpy.ops.object.camera_add();c=bpy.context.object;s.camera=c;c.data.type='ORTHO'
 for side in ['Left','Right']:
  b=next((b for b in arm.data.bones if b.name.endswith(side+'Hand')),None)
  if not b:report[name][side]={'error':'missing hand bone'};continue
  stats={}
  for digit in ['Thumb','Index','Middle','Ring','Pinky']:
   bones=[b.name for b in arm.data.bones if side+'Hand'+digit in b.name]
   counts=[sum(1 for o in meshes for v in o.data.vertices for g in v.groups if g.weight>.1 and o.vertex_groups[g.group].name==bn) for bn in bones]
   stats[digit]={'segments':len(bones),'weightedVertices':sum(counts)}
  report[name][side]=stats
  h=arm.matrix_world@b.head_local
  points=[arm.matrix_world@x.tail_local for x in arm.data.bones if side+'Hand' in x.name and any(d in x.name for d in ['Thumb','Index','Middle','Ring','Pinky'])]
  target=(h+sum(points,Vector())/len(points))/2 if points else h+Vector((.075 if side=='Left' else -.075,0,0))
  extent=max([(v-target).length for v in points]+[.09]);c.data.ortho_scale=max(.21,extent*2.9)
  c.location=target+Vector((0,-.17,.62));c.rotation_euler=(target-c.location).to_track_quat('-Z','Y').to_euler()
  s.render.filepath=str(output/f'{name}-{side}.png');bpy.ops.render.render(write_still=True)
 (output/'counts.json').write_text(json.dumps(report,indent=2))
