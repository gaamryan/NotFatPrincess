import {World,inside,type Solid,type Team,type Body} from '../meadow/world.ts';
export type XY=[number,number];
export const HARVEST={id:'autumn',name:'Harvest Keep — The Great Pumpkin Panic',halfX:66,halfZ:42.4,roadWidth:6.8,ringRadius:[47,30] as XY,spawn:[-52,-26] as XY,plaza:[0,0] as XY};
export const ringPoints:XY[]=Array.from({length:97},(_,i)=>[47*Math.cos(i*Math.PI/48),30*Math.sin(i*Math.PI/48)]);
export const roads:{id:string;points:XY[];width:number}[]=[
 {id:'ring',points:ringPoints,width:HARVEST.roadWidth},
 {id:'west-gate',points:[[-41,-26],[-34,-24],[-22,-8],[-14,0],[0,0]],width:7},
 {id:'east-gate',points:[[41,26],[34,24],[22,8],[14,0],[0,0]],width:7},
 {id:'west-exit',points:[[-52,-17],[-49,-10],[-46,0]],width:6},
 {id:'east-exit',points:[[52,17],[49,10],[46,0]],width:6},
 {id:'east-west',points:[[-47,0],[-29,0],[-14,0],[0,0],[14,0],[29,0],[47,0]],width:6},
 {id:'north-south',points:[[0,-30],[0,-13],[0,0],[0,13],[0,30]],width:6},
];
export const bases=([-1,1] as const).map(s=>({team:(s===-1?'blue':'red') as Team,s,x:s*52,z:s*26,
 bounds:[s*52-11,s*52+11,s*26-9,s*26+9] as [number,number,number,number],gate:[s*41,s*26] as XY,exit:[s*52,s*17] as XY,
 throne:[s*59,s*26] as XY,dungeon:[s*59,s*31] as XY,station:[s*47,s*31] as XY,stable:[s*47,s*21] as XY}));
export const fields=[{x:-7,z:-22,w:10,d:10},{x:7,z:22,w:10,d:10},{x:13,z:-20,w:10,d:9},{x:-13,z:20,w:10,d:9}];
export const orchardZones=([-1,1] as const).flatMap(s=>[-1,1].map(t=>({x:s*26,z:t*12,w:17,d:12})));
export const outposts:XY[]=[[-34,11],[-12,-12],[12,12],[34,-11]];
export const resources:{x:number;z:number;kind:'wood'|'ore'}[]=[{x:-37,z:17,kind:'wood'},{x:37,z:-17,kind:'wood'},{x:-11,z:32,kind:'ore'},{x:11,z:-32,kind:'ore'}];
export type Hedge=Solid&{hp:number;maxHP:number;kind:'hedge'|'fence'};
const segmentDist=(x:number,z:number,a:XY,b:XY)=>{const dx=b[0]-a[0],dz=b[1]-a[1],d=dx*dx+dz*dz,t=d?Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/d)):0;return Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz);};
export function roadClearance(x:number,z:number){let d=Infinity;for(const r of roads)for(let i=1;i<r.points.length;i++)d=Math.min(d,segmentDist(x,z,r.points[i-1],r.points[i])-r.width/2);return d;}
const inPlaza=(x:number,z:number,pad=0)=>Math.abs(x)<17+pad&&Math.abs(z)<10+pad;
const nearReserved=(x:number,z:number,pad=0)=>roadClearance(x,z)<pad||inPlaza(x,z,pad)||outposts.some(p=>Math.hypot(x-p[0],z-p[1])<3.4+pad)||resources.some(p=>Math.hypot(x-p.x,z-p.z)<2.2+pad)||bases.some(b=>x>b.bounds[0]-pad&&x<b.bounds[1]+pad&&z>b.bounds[2]-pad&&z<b.bounds[3]+pad);
const orchardCandidates:XY[]=orchardZones.flatMap(o=>Array.from({length:20},(_,i)=>[o.x+(i%5-2)*3.05,o.z+(Math.floor(i/5)-1.5)*2.6] as XY).filter(([x,z])=>!nearReserved(x,z,1.25)));
export const hedgeDefs:Hedge[]=([-1,1] as const).flatMap(s=>[
 {id:'hedge-west'+s,x:s*22,z:-s*11,w:1.05,d:4.0,top:1.02,bottom:0,kind:'hedge' as const,hp:33,maxHP:33},
 {id:'hedge-east'+s,x:s*30,z:-s*8,w:4.2,d:.95,top:1.0,bottom:0,kind:'hedge' as const,hp:33,maxHP:33},
 {id:'fence'+s,x:s*9,z:-s*19,w:.5,d:5.0,top:1.0,bottom:0,kind:'fence' as const,hp:22,maxHP:22},
]).filter(h=>roadClearance(h.x,h.z)>Math.hypot(h.w,h.d)/2+.15&&!inPlaza(h.x,h.z,.3));
export const orchards=orchardCandidates.filter(([x,z])=>!hedgeDefs.some(h=>Math.abs(x-h.x)<h.w/2+1.0&&Math.abs(z-h.z)<h.d/2+1.0));
export const marketSolids:Solid[]=[
 {id:'barn',x:7,z:-8.1,w:8,d:4.2,top:3.3,bottom:0},
 ...[-1,1].map(s=>({id:'stall'+s,x:s*15,z:-4,w:2.0,d:2.7,top:1.7,bottom:0})),
];
export const wagonPath=(u:number):XY=>[11*Math.sin(Math.PI*2*u),4.2*Math.sin(Math.PI*4*u)];
/** A 28 s figure eight with symmetric 2 s dwell at the two claim nodes. */
export function wagonAt(t:number){const cycle=Math.floor(t/28),p=((t%28)+28)%28;let u:number,stop=-1;if(p<6)u=p/24;else if(p<8){u=.25;stop=0;}else if(p<20)u=.25+(p-8)/24;else if(p<22){u=.75;stop=1;}else u=.75+(p-22)/24;const [x,z]=wagonPath(u);return {x,z,u,stop,cycle};}
export const pumpkinLanes=[{x0:27,x1:57,z:-36},{x0:-27,x1:-57,z:36}];
export function pumpkinAt(t:number){const n=Math.floor(t/18),p=t%18,lane=pumpkinLanes[n%2];const warning=p>=7&&p<9.5,rolling=p>=9.5&&p<13.5,u=Math.max(0,Math.min(1,(p-9.5)/4));return {...lane,warning,rolling,x:lane.x0+(lane.x1-lane.x0)*u,event:n,remaining:9.5-p};}
export function affectedByPumpkin(p:{x:number;z:number},h:ReturnType<typeof pumpkinAt>){return p.x>=Math.min(h.x0,h.x1)-1.7&&p.x<=Math.max(h.x0,h.x1)+1.7&&Math.abs(p.z-h.z)<=2.2;}
export class HarvestWorld extends World{
 protected halfX=HARVEST.halfX;protected halfZ=HARVEST.halfZ;
 hedges=hedgeDefs.map(h=>({...h}));
 constructor(){super();this.solids=[];this.breakables=[];
  for(const b of bases){const [l,r,n,s]=b.bounds,front=b.s===-1?r:l,back=b.s===-1?l:r,exit=b.s===-1?s:n,closed=b.s===-1?n:s;
   const wall=(suffix:string,x:number,z:number,w:number,d:number)=>this.solids.push({id:b.team+'-'+suffix,x,z,w,d,top:2.4,bottom:0});
   wall('back',back,b.z,.7,s-n);wall('front-a',front,b.z-6.5,.7,5);wall('front-b',front,b.z+6.5,.7,5);
   wall('closed-side',b.x,closed,r-l,.7);wall('exit-left',b.x-7.5,exit,7,.7);wall('exit-right',b.x+7.5,exit,7,.7);
   for(const [id,p] of [['station',b.station],['stable',b.stable],['throne',b.throne]] as const)this.solids.push({id:b.team+'-'+id,x:p[0],z:p[1],w:2.3,d:2.3,bottom:0,top:1.7});
  }
  this.solids.push(...marketSolids);
  for(const [i,[x,z]] of orchards.entries())this.solids.push({id:'tree'+i,x,z,w:.65,d:.65,top:2.2,bottom:0});
 }
 activeSolids(){return [...this.solids,...this.hedges.filter(h=>h.hp>0)];}
 gateSolids(_team:Team):Solid[]{return [];} // review route navigation, not live siege gates
 baseSurface(_x:number,_z:number){return {y:0,water:false,slow:1};}
 damageHedges(b:Body,dx:number,dz:number,heavy:boolean){const hit:Hedge[]=[];for(const h of this.hedges){if(!h.hp)continue;const x=h.x-b.x,z=h.z-b.z,dist=Math.hypot(x,z),reach=heavy?2.1:1.35;
   if(dist>reach+Math.hypot(h.w,h.d)/2||x*dx+z*dz<-.12||!this.clearLine(b,{x:h.x,y:0,z:h.z},h.id))continue;h.hp=Math.max(0,h.hp-(heavy?33:12));hit.push(h);
  }return hit;}
}
export function harvestSpawn():Body{return {x:HARVEST.spawn[0],z:HARVEST.spawn[1],y:0,vy:0,grounded:true,radius:.32,height:1,charge:0,charging:false,team:'blue',weight:0};}
