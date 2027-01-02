import layout from './layout.json' with {type:'json'};
export type Team='blue'|'red';
export type Rect={x:number;z:number;w:number;d:number};
export type Solid=Rect&{id:string;top:number;bottom:number;hp?:number;team?:Team};
export type BreakableKind='crate'|'barrel';
export type Breakable=Solid&{kind:BreakableKind;hp:number;maxHP:number};
export const BREAKABLES:readonly Breakable[]=([-1,1] as const).flatMap(side=>[
 {id:`crate_${side}`,kind:'crate' as const,x:side*10.3,z:-7.1,w:1.0,d:1.0,bottom:0,top:.94,hp:34,maxHP:34},
 {id:`barrel_${side}`,kind:'barrel' as const,x:side*17.5,z:6.8,w:.96,d:.96,bottom:0,top:1.12,hp:42,maxHP:42}
]);
export type Point={x:number;y:number;z:number};
export type Body=Point&{vy:number;radius:number;height:number;grounded:boolean;charge:number;charging:boolean;team:Team;weight:number};
export const MAP=layout;
export const S=MAP.fieldScale;
export const HALF_X=MAP.bounds.x[1], HALF_Z=MAP.bounds.z[1], RIVER_EDGE=MAP.river.x[1];
export const TUNING={step:1/120,gravity:18,walk:5.2,hop:4.6,super:8.8,chargeTime:.85,stepHeight:.32};
export const inside=(p:{x:number;z:number},r:Rect)=>Math.abs(p.x-r.x)<=r.w/2&&Math.abs(p.z-r.z)<=r.d/2;
export const clamp=(n:number,l:number,h:number)=>Math.max(l,Math.min(h,n));
export const rect=(x:number,z:number,w:number,d:number):Rect=>({x,z,w,d});
export class World {
  protected halfX=HALF_X; protected halfZ=HALF_Z;
  bridgeHP=100;
  gates:Record<Team,number>={blue:100,red:100};
  solids:Solid[]=[];
  breakables:Breakable[]=BREAKABLES.map(p=>({...p}));
  activeSolids(){return [...this.solids,...this.breakables.filter(p=>p.hp>0)];}
  damageProp(id:string,amount:number){const p=this.breakables.find(p=>p.id===id);if(!p||p.hp<=0||!(amount>0))return null;const before=p.hp;p.hp=Math.max(0,p.hp-amount);return {prop:p,amount:before-p.hp,broken:p.hp===0};}
  constructor(){
    for(const b of MAP.bases){
      const [l,r,n,s]=b.bounds; const edge=b.team==='blue'?r:l; const back=b.team==='blue'?l:r;
      const wall=(id:string,x:number,z:number,w:number,d:number)=>this.solids.push({id,x,z,w,d,top:2.4,bottom:0});
      wall(b.team+'-north',(l+r)/2,n,r-l,0.7);wall(b.team+'-south',(l+r)/2,s,r-l,.7);wall(b.team+'-back',back,0,.7,s-n);
      wall(b.team+'-front-n',edge,-6.5*S,.7,7*S);wall(b.team+'-front-s',edge,6.5*S,.7,7*S);
    }
    for(const [i,[x,z]] of MAP.jumpTests[2].centers!.entries())this.solids.push({id:'step'+i,x,z,w:1.05,d:1.0,bottom:-.4,top:.12});
    for(const b of MAP.bases){for(const [id,xy,height] of [['station',b.classStation,1.5],['stable',b.stable,.9]] as const)this.solids.push({id:b.team+'-'+id,x:xy[0],z:xy[1],w:2.3,d:2.3,bottom:0,top:height});}
    for(const r of MAP.resources.filter(r=>r.id==='bakery'||r.id==='windmill'))this.solids.push({id:r.id,x:r.center[0],z:r.center[1],w:2.5,d:2.5,bottom:0,top:2.2});
    for(const sign of [-1,1]){
      this.solids.push({id:'ledge'+sign,x:sign*7*S,z:-9*S,w:2.8*S,d:2.3*S,bottom:0,top:.8});
      for(const [i,z] of [-19,8,19].entries())this.solids.push({id:'rock'+sign+i,x:sign*(15+i%2*2)*S,z:z*S,w:1.8,d:1.5,bottom:0,top:1.1});
    }
  }
  gateSolids(team:Team):Solid[] { return MAP.bases.filter(b=>b.team!==team&&this.gates[b.team as Team]>0).map(b=>({id:b.team+'_gate',team:b.team as Team,x:b.gate[0],z:b.gate[1],w:.8,d:6*S,top:2.5,bottom:0,hp:this.gates[b.team as Team]})); }
  baseSurface(x:number,z:number){
    if(Math.abs(x)>RIVER_EDGE){const a=Math.abs(x);if(a<6*S&&z>=-16.8*S&&z<=-13.2*S&&this.bridgeHP>0)return {y:.6*(6*S-a)/(2*S),water:false,slow:1};return {y:0,water:false,slow:1};}
    for(const route of MAP.routes){const c=route.crossing;if(route.id==='woodland'&&this.bridgeHP<=0)continue;if(x>=c.x[0]&&x<=c.x[1]&&z>=c.z[0]&&z<=c.z[1])return {y:c.height,water:route.id==='ford',slow:route.id==='ford'?.62:1};}
    return {y:MAP.river.defaultDepth*Math.min(1,Math.max(0,(RIVER_EDGE-Math.abs(x))/(1.5*S))),water:true,slow:.44};
  }
  support(x:number,z:number,feet:number,stepHeight=TUNING.stepHeight){let h=this.baseSurface(x,z).y;for(const s of this.activeSolids())if(inside({x,z},s)&&s.top<=feet+stepHeight)h=Math.max(h,s.top);return h;}
  damageStructure(id:string,amount:number){if(id==='woodland_bridge')this.bridgeHP=clamp(this.bridgeHP-amount,0,100);else if(id==='blue_gate'||id==='red_gate'){const team=id.split('_')[0] as Team;this.gates[team]=clamp(this.gates[team]-amount,0,100);}}
  isBlocked(b:Body,x:number,z:number){for(const s of [...this.activeSolids(),...this.gateSolids(b.team)]){if(b.y+(b.grounded?TUNING.stepHeight:.04)>=s.top||b.y+b.height<=s.bottom)continue;const dx=Math.max(Math.abs(x-s.x)-s.w/2,0),dz=Math.max(Math.abs(z-s.z)-s.d/2,0);if(dx*dx+dz*dz<b.radius*b.radius)return true;} const next=this.baseSurface(x,z).y;return next>b.y+TUNING.stepHeight;}
  clearLine(a:Body,b:Point,ignore?:string){const steps=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/.16));for(let i=1;i<steps;i++){const t=i/steps,x=a.x+(b.x-a.x)*t,z=a.z+(b.z-a.z)*t,y=a.y+.45+(b.y-a.y)*t;for(const s of [...this.activeSolids(),...this.gateSolids(a.team)])if(s.id!==ignore&&y>s.bottom&&y<s.top&&inside({x,z},s))return false;}return true;}
  step(b:Body,input:{x:number;z:number;jump:boolean},dt:number){
    const wasGround=b.grounded;
    if(input.jump&&b.grounded){b.charging=true;b.charge=clamp(b.charge+dt,0,TUNING.chargeTime);}
    if(!input.jump&&b.charging){if(b.grounded){const t=clamp((b.charge-.12)/(TUNING.chargeTime-.12),0,1);b.vy=(TUNING.hop+(TUNING.super-TUNING.hop)*t)/(1+b.weight*.27);b.grounded=false;}b.charging=false;b.charge=0;}
    const s=this.baseSurface(b.x,b.z);const norm=Math.max(1,Math.hypot(input.x,input.z));
    const speed=TUNING.walk*s.slow/(1+b.weight*.42)*(b.charging?.48:1);
    let dx=input.x/norm*speed*dt,dz=input.z/norm*speed*dt;
    if(s.water&&wasGround)dz+=.45*dt;
    const nx=clamp(b.x+dx,-this.halfX+b.radius,this.halfX-b.radius),nz=clamp(b.z+dz,-this.halfZ+b.radius,this.halfZ-b.radius);
    if(!this.isBlocked(b,nx,b.z))b.x=nx;if(!this.isBlocked(b,b.x,nz))b.z=nz;
    const ground=this.support(b.x,b.z,b.y,b.grounded?TUNING.stepHeight:.04);
    if(b.grounded&&ground<b.y-.05)b.grounded=false;
    if(!b.grounded){b.vy-=TUNING.gravity*dt;b.y+=b.vy*dt;if(b.vy<=0&&b.y<=ground){b.y=ground;b.vy=0;b.grounded=true;}}
    else b.y=ground;
  }
}
export function spawn(team:Team):Body {const b=MAP.bases.find(b=>b.team===team)!;return {x:b.spawn[0],z:b.spawn[1],y:0,vy:0,grounded:true,radius:.32,height:1,charge:0,charging:false,team,weight:0};}
