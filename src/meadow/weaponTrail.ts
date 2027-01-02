import * as T from 'three';
import type {Actor} from './match.ts';

/** Purely visual ribbon: follows the actual attached weapon mesh, never modifies hitboxes. */
type Sample={base:T.Vector3;tip:T.Vector3;age:number};
type Trail={weapon:T.Mesh;hand:T.Object3D|null;ends:[T.Vector3,T.Vector3];history:Sample[];mesh:T.Mesh<T.BufferGeometry,T.MeshBasicMaterial>};
const MAX=9, LIFETIME=.19;
export class WeaponTrails{
 private trails:Trail[]=[];private token=-1;
 constructor(private scene:T.Scene,avatar:T.Object3D,team:'blue'|'red'){
  avatar.traverse(o=>{if(!(o instanceof T.Mesh)||o.userData.scribbleOutline||!/sword|crescent.?blade|crescent.?staff/i.test(o.name))return;const g=o.geometry;g.computeBoundingBox();const b=g.boundingBox;if(!b)return;const c=b.getCenter(new T.Vector3()),s=b.getSize(new T.Vector3());const axis=s.x>s.y&&s.x>s.z?'x':s.y>s.z?'y':'z';const lo=c.clone(),hi=c.clone();lo[axis]=b.min[axis];hi[axis]=b.max[axis];let hand:T.Object3D|null=o.parent;while(hand&&!/Hand$/i.test(hand.name))hand=hand.parent;
   const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(new Float32Array(MAX*2*3),3).setUsage(T.DynamicDrawUsage));geo.setAttribute('color',new T.BufferAttribute(new Float32Array(MAX*2*4),4).setUsage(T.DynamicDrawUsage));const indices=[];for(let i=0;i<MAX-1;i++){const j=i*2;indices.push(j,j+1,j+2,j+1,j+3,j+2);}geo.setIndex(indices);geo.setDrawRange(0,0);const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({color:team==='blue'?0xffe9b6:0xffc0a8,vertexColors:true,side:T.DoubleSide,transparent:true,depthWrite:false}));mesh.frustumCulled=false;mesh.visible=false;mesh.renderOrder=2;this.scene.add(mesh);this.trails.push({weapon:o,hand,ends:[lo,hi],history:[],mesh});
  });
 }
 update(a:Actor,dt:number,enabled:boolean){
  const action=a.action;const melee=!!action&&(action.slot==='standard'||action.slot==='charged'||(action.slot==='special'&&a.classId!=='priest'));const serial=action?.serial??-1;
  if(!enabled||!a.hp||(serial!==this.token&&serial!==-1)){for(const t of this.trails)t.history=[];}this.token=serial;
  for(const t of this.trails){for(const h of t.history)h.age+=dt;t.history=t.history.filter(h=>h.age<LIFETIME);
   if(enabled&&melee&&action.elapsed>=Math.max(0,action.impact-.11)&&action.elapsed<=action.impact+.14){
    t.weapon.updateWorldMatrix(true,false);const lo=t.weapon.localToWorld(t.ends[0].clone()),hi=t.weapon.localToWorld(t.ends[1].clone());const hand=t.hand?.getWorldPosition(new T.Vector3())??t.weapon.getWorldPosition(new T.Vector3());const tip=lo.distanceToSquared(hand)>hi.distanceToSquared(hand)?lo:hi,base=tip===lo?hi:lo;
    const last=t.history[t.history.length-1];if(last&&last.tip.distanceTo(tip)>1.5)t.history=[];if(!last||last.tip.distanceTo(tip)>.015)t.history.push({base:base.lerp(tip,.22),tip,age:0});while(t.history.length>MAX)t.history.shift();
   }
   const p=t.mesh.geometry.getAttribute('position'),c=t.mesh.geometry.getAttribute('color');for(let i=0;i<t.history.length;i++){const h=t.history[i],alpha=Math.max(0,1-h.age/LIFETIME)*.70;p.setXYZ(i*2,h.base.x,h.base.y,h.base.z);p.setXYZ(i*2+1,h.tip.x,h.tip.y,h.tip.z);c.setXYZW(i*2,1,.68,.38,alpha*.35);c.setXYZW(i*2+1,1,1,.84,alpha);}p.needsUpdate=true;c.needsUpdate=true;t.mesh.geometry.setDrawRange(0,Math.max(0,t.history.length-1)*6);t.mesh.visible=enabled&&t.history.length>=2;
  }
 }
 count(){return this.trails.length;}
 activeCount(){return this.trails.filter(t=>t.mesh.visible).length;}
 dispose(){for(const t of this.trails){this.scene.remove(t.mesh);t.mesh.geometry.dispose();t.mesh.material.dispose();}this.trails=[];}
}
