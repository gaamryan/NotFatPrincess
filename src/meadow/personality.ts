import * as T from 'three';
import type {Actor} from './match.ts';
import type {ClassId} from './classes.ts';
type Pose=[number,number,number,number,number]; // lean, tilt, squash, stretch, face intensity
const POS:Partial<Record<ClassId,{wind:Pose;impact:Pose;recover:Pose}>>={
 warrior:{wind:[-.24,-.05,.88,1.10,.85],impact:[.36,.10,.91,1.14,1],recover:[-.065,-.035,1.05,.97,.35]},
 ninja:{wind:[-.27,-.20,.80,1.18,.9],impact:[.32,.28,.89,1.16,1],recover:[.08,-.13,1.06,.94,.42]},
 priest:{wind:[-.25,.09,1.10,.93,.65],impact:[.20,-.10,.91,1.13,1],recover:[-.08,.10,1.07,.96,.28]}
};
const neutral:Pose=[0,0,1,1,0];
const mix=(a:Pose,b:Pose,t:number)=>a.map((v,i)=>T.MathUtils.lerp(v,b[i],t*t*(3-2*t))) as Pose;
/** Authored anticipation, contact, overshoot and settle keys, anchored on the authoritative impact. */
export function actionPose(a:Actor):Pose|null{
 const act=a.action,p=POS[a.classId];if(!act||!p)return null;
 const strength=act.slot==='standard'?.66:act.slot==='secondary'?.62:1;
 const before=act.elapsed<=act.impact;const t=before?act.elapsed/Math.max(.001,act.impact):(act.elapsed-act.impact)/Math.max(.001,act.duration-act.impact);
 let v:Pose;
 if(before)v=t<.72?mix(neutral,p.wind,t/.72):mix(p.wind,p.impact,(t-.72)/.28);
 else v=t<.34?mix(p.impact,p.recover,t/.34):mix(p.recover,neutral,(t-.34)/.66);
 return mix(neutral,v,strength);
}
type Profile={eyeY:number;eyeX:number;mouthY:number;front:number;mask:boolean};
const profiles:Partial<Record<ClassId,Profile>>={
 warrior:{eyeY:.670,eyeX:.056,mouthY:.596,front:.095,mask:false},
 ninja:{eyeY:.578,eyeX:.054,mouthY:.50,front:.082,mask:true},
 priest:{eyeY:.695,eyeX:.056,mouthY:.64,front:.160,mask:false}
};
const cache=new WeakMap<T.BufferGeometry,T.BufferGeometry>();
const bell=(v:number,s:number)=>Math.exp(-((v/s)**2)*1.75);
const smooth=(a:number,b:number,v:number)=>T.MathUtils.smoothstep(v,a,b);
type FaceMesh=T.SkinnedMesh&{morphTargetInfluences:number[]};
export class FacialPerformance{
 private mesh?:FaceMesh; private state='neutral';
 constructor(avatar:T.Object3D,id:ClassId){
  const p=profiles[id];if(!p)return;
  avatar.traverse(o=>{
   const m=o as T.SkinnedMesh;if(this.mesh||!m.isSkinnedMesh||!m.geometry.getAttribute('skinIndex')||m.geometry.getAttribute('position').count<1000)return;
   const head=m.skeleton.bones.findIndex(b=>/Head$/i.test(b.name));if(head<0)return;
   let g=cache.get(m.geometry);
   if(!g){g=m.geometry.clone();const pos=g.getAttribute('position'),j=g.getAttribute('skinIndex'),w=g.getAttribute('skinWeight');const arrays=Array.from({length:4},()=>new Float32Array(pos.count*3));
    for(let i=0;i<pos.count;i++){
     const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i);let weight=0;for(let d=0;d<4;d++)if(j.getComponent(i,d)===head)weight+=w.getComponent(i,d);
     const front=smooth(p.front-.025,p.front+.025,z)*smooth(.4,.85,weight);
     const eye=bell(Math.abs(x)-p.eyeX,.052)*bell(y-p.eyeY,.043)*front;
     const brow=bell(Math.abs(x)-p.eyeX,.068)*bell(y-(p.eyeY+.034),.033)*front;
     const mouth=p.mask?0:bell(x,.061)*bell(y-p.mouthY,.039)*front;
     // Relative morph targets: sculpt-like deformation of the actual baked facial surface.
     arrays[0][i*3+1]=-(y-p.eyeY)*eye*.78-brow*.007; // Blink
     arrays[1][i*3+1]=-(y-p.eyeY)*eye*.43 + brow*.011*(Math.abs(x)-.052)/.056 - mouth*.004;
     arrays[1][i*3]=Math.sign(x)*brow*.006; // Battle scowl
     arrays[2][i*3+1]=(y-p.eyeY)*eye*.45+brow*.018-mouth*.021;
     arrays[2][i*3]=x*mouth*.19; // Shock / hit face
     arrays[3][i*3+1]=-(y-p.eyeY)*eye*.35 + mouth*.017*Math.min(1,Math.abs(x)/.043);
     arrays[3][i*3]=x*mouth*.24; // Smile / victory
    }
    g.morphTargetsRelative=true;g.morphAttributes.position=arrays.map((v,i)=>{const a=new T.Float32BufferAttribute(v,3);a.name=['Blink','Scowl','Shock','Smile'][i];return a;});cache.set(m.geometry,g);
   }
   m.geometry=g;m.updateMorphTargets();this.mesh=m as FaceMesh;
  });
 }
 update(a:Actor,now:number,winner:boolean,lose:boolean,reduce:boolean){
  if(!this.mesh)return;const i=this.mesh.morphTargetInfluences;
  const pose=actionPose(a);const phase=(now*.001+a.id*.877)%3.7;const blink=phase<.145?Math.sin(phase/.145*Math.PI):0;
  let target=[blink,0,0,0];this.state=blink>.4?'blink':'neutral';
  if(!a.hp){target=[.86,0,.9,0];this.state='KO';}
  else if(a.hitReact>0){target=[0,0,Math.min(1,a.hitReact/.16),0];this.state='shock';}
  else if(winner){target=[0,0,0,1];this.state='smile';}
  else if(lose){target=[.24,.25,.42,0];this.state='dejected';}
  else if(pose){target=[0,pose[4],0,0];this.state='scowl';}
  else if(a.charging){target=[0,.88,0,0];this.state='scowl';}
  else if(a.weight>0){target=[0,.72,.20,0];this.state='strain';}
  if(reduce&&this.state==='blink')target[0]=0;
  for(let k=0;k<4;k++)i[k]=T.MathUtils.clamp(target[k],0,1);
 }
 status(){return {morphs:this.mesh?.morphTargetInfluences?.length??0,state:this.state};}
}
