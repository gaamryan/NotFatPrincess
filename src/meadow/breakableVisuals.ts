import * as T from 'three';
import {BREAKABLES,type World} from './world.ts';
/** Modular gameplay prop meshes: parts are deliberately separable for impact animation. */
export class BreakableVisuals {
 private views=new Map<string,{group:T.Group;body:T.Group;hp:number;flash:number;debris:T.Group}>();
 constructor(scene:T.Scene){
  const wood=new T.MeshToonMaterial({color:0xb87537}),dark=new T.MeshToonMaterial({color:0x513229}),edge=new T.MeshToonMaterial({color:0xe3a65c}),iron=new T.MeshToonMaterial({color:0x535b61}),red=new T.MeshToonMaterial({color:0xd04b36});
  function mesh(parent:T.Group,g:T.BufferGeometry,m:T.Material,x:number,y:number,z:number){const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o;}
  const box=(parent:T.Group,m:T.Material,x:number,y:number,z:number,w:number,h:number,d:number)=>mesh(parent,new T.BoxGeometry(w,h,d),m,x,y,z);
  for(const p of BREAKABLES){const group=new T.Group(),body=new T.Group(),debris=new T.Group();group.position.set(p.x,0,p.z);scene.add(group);group.add(body,debris);
   if(p.kind==='crate'){
    box(body,dark,0,.46,0,.98,.90,.98);
    for(const side of [-1,1]){
     for(let n=0;n<4;n++){box(body,wood,(n-1.5)*.234,.46,side*.493,.215,.85,.04);box(body,wood,side*.493,.46,(n-1.5)*.234,.04,.85,.215);}
     for(const h of [.12,.80]){box(body,edge,0,h,side*.522,1.03,.13,.065);box(body,edge,side*.522,h,0,.065,.13,1.03);}
     const brace=box(body,edge,0,.46,side*.54,1.04,.13,.07);brace.rotation.z=side*.7;
    }
    for(let n=0;n<4;n++)box(body,wood,(n-1.5)*.234,.93,0,.22,.055,.95);
   }else{
    const lathe=new T.LatheGeometry([new T.Vector2(.35,0),new T.Vector2(.40,.08),new T.Vector2(.48,.42),new T.Vector2(.48,.67),new T.Vector2(.40,1.03),new T.Vector2(.35,1.08)],10);
    mesh(body,lathe,wood,0,0,0);
    for(const y of [.17,.85])mesh(body,new T.CylinderGeometry(.445,.445,.10,12),iron,0,y,0);
    mesh(body,new T.CylinderGeometry(.35,.35,.055,12),edge,0,1.07,0);
    for(let i=0;i<10;i++){const a=i*Math.PI/5;const stave=box(body,dark,Math.cos(a)*.456,.54,Math.sin(a)*.456,.025,.56,.025);stave.rotation.y=-a;}
    // Red hazard band and an identifiable gold star emblem.
    mesh(body,new T.CylinderGeometry(.49,.49,.20,12),red,0,.52,0);
    const emblem=mesh(body,new T.TorusGeometry(.11,.023,5,5),edge,0,.52,.49);emblem.rotation.z=Math.PI/2;
   }
   for(let i=0;i<7;i++){const a=i*2.4;const d=box(debris,i%2?edge:wood,Math.cos(a)*(.27+i*.09),.04+random(i)*.11,Math.sin(a)*(.27+i*.09),.15,.08,.30+random(i+3)*.21);d.rotation.y=a;d.rotation.z=random(i+2)*.25;}debris.visible=false;
   this.views.set(p.id,{group,body,hp:p.hp,flash:0,debris});
  }
 }
 update(world:World,dt:number,reduced:boolean){
  for(const p of world.breakables){const v=this.views.get(p.id)!;if(p.hp<v.hp)v.flash=.24;v.hp=p.hp;v.flash=Math.max(0,v.flash-dt);v.body.visible=p.hp>0;v.debris.visible=p.hp===0;
   const t=reduced?0:v.flash/.24;v.body.rotation.z=Math.sin(t*15)*t*.12;v.body.scale.set(1+t*.08,1-t*.10,1+t*.08);
  }
 }
}
const random=(i:number)=>((Math.sin(i*98.17+1)*42563.21)%1+1)%1;
